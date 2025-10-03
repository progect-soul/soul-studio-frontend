/**
 * Connection Pool Manager for ADK Streaming
 * 
 * Manages multiple concurrent streaming connections with:
 * - Connection health monitoring
 * - Load balancing
 * - Automatic cleanup
 * - Connection reuse
 */

import { ADKLiveStreamingClient, ConnectionHealth } from './enhanced-streaming-client'

export interface ConnectionPoolConfig {
  maxConnections?: number
  healthCheckInterval?: number
  idleTimeout?: number
  enableLoadBalancing?: boolean
}

export interface PooledConnection {
  client: ADKLiveStreamingClient
  sessionId: string
  createdAt: number
  lastUsed: number
  health: ConnectionHealth
}

export class LoadBalancer {
  /**
   * Get optimal server endpoint for new connections
   * Currently uses round-robin, can be extended for weighted algorithms
   */
  getOptimalServer(servers: string[] = ['http://127.0.0.1:8001']): string {
    // Simple round-robin for now
    // In production, this could check server health, load, etc.
    return servers[0]
  }
}

export class ADKConnectionPool {
  private connections: Map<string, PooledConnection> = new Map()
  private healthCheckTimer: NodeJS.Timeout | null = null
  private cleanupTimer: NodeJS.Timeout | null = null
  private config: Required<ConnectionPoolConfig>
  private loadBalancer: LoadBalancer
  
  constructor(config: ConnectionPoolConfig = {}) {
    this.config = {
      maxConnections: config.maxConnections ?? 10,
      healthCheckInterval: config.healthCheckInterval ?? 5000,
      idleTimeout: config.idleTimeout ?? 300000, // 5 minutes
      enableLoadBalancing: config.enableLoadBalancing ?? true
    }
    
    this.loadBalancer = new LoadBalancer()
    this.startHealthMonitoring()
    this.startCleanup()
  }
  
  /**
   * Get or create an optimal connection for a session
   */
  async getConnection(sessionId: string): Promise<ADKLiveStreamingClient> {
    // Check if we have an existing healthy connection
    const existingConnection = this.connections.get(sessionId)
    
    if (existingConnection && this.isHealthy(existingConnection)) {
      existingConnection.lastUsed = Date.now()
      return existingConnection.client
    }
    
    // Check if we're at max capacity
    if (this.connections.size >= this.config.maxConnections) {
      // Try to cleanup idle connections
      this.cleanupIdleConnections()
      
      if (this.connections.size >= this.config.maxConnections) {
        throw new Error('Connection pool at maximum capacity')
      }
    }
    
    // Create new connection
    const serverEndpoint = this.config.enableLoadBalancing 
      ? this.loadBalancer.getOptimalServer()
      : 'http://127.0.0.1:8001'
      
    const client = new ADKLiveStreamingClient(`${serverEndpoint}/api/adk`)
    
    const pooledConnection: PooledConnection = {
      client,
      sessionId,
      createdAt: Date.now(),
      lastUsed: Date.now(),
      health: client.getConnectionHealth()
    }
    
    this.connections.set(sessionId, pooledConnection)
    console.log(`Created new connection for session ${sessionId} (pool size: ${this.connections.size})`)
    
    return client
  }
  
  /**
   * Release a connection back to the pool
   */
  releaseConnection(sessionId: string, closeConnection: boolean = false) {
    const connection = this.connections.get(sessionId)
    
    if (connection) {
      if (closeConnection) {
        connection.client.closeConnections()
        this.connections.delete(sessionId)
        console.log(`Closed and removed connection for session ${sessionId}`)
      } else {
        connection.lastUsed = Date.now()
        console.log(`Released connection for session ${sessionId} back to pool`)
      }
    }
  }
  
  /**
   * Check if a connection is healthy
   */
  private isHealthy(connection: PooledConnection): boolean {
    const health = connection.client.getConnectionHealth()
    connection.health = health
    
    return health.isHealthy && health.connectionType !== 'none'
  }
  
  /**
   * Start periodic health monitoring
   */
  private startHealthMonitoring() {
    this.stopHealthMonitoring()
    
    this.healthCheckTimer = setInterval(() => {
      for (const [sessionId, connection] of this.connections.entries()) {
        if (!this.isHealthy(connection)) {
          console.warn(`Unhealthy connection detected for session ${sessionId}`)
          
          // Close unhealthy connections
          connection.client.closeConnections()
          this.connections.delete(sessionId)
        }
      }
    }, this.config.healthCheckInterval)
  }
  
  /**
   * Stop health monitoring
   */
  private stopHealthMonitoring() {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer)
      this.healthCheckTimer = null
    }
  }
  
  /**
   * Start periodic cleanup of idle connections
   */
  private startCleanup() {
    this.stopCleanup()
    
    this.cleanupTimer = setInterval(() => {
      this.cleanupIdleConnections()
    }, this.config.healthCheckInterval * 2)
  }
  
  /**
   * Stop cleanup timer
   */
  private stopCleanup() {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer)
      this.cleanupTimer = null
    }
  }
  
  /**
   * Cleanup idle connections
   */
  private cleanupIdleConnections() {
    const now = Date.now()
    const connectionsToRemove: string[] = []
    
    for (const [sessionId, connection] of this.connections.entries()) {
      const idleTime = now - connection.lastUsed
      
      if (idleTime > this.config.idleTimeout) {
        console.log(`Removing idle connection for session ${sessionId} (idle for ${idleTime}ms)`)
        connection.client.closeConnections()
        connectionsToRemove.push(sessionId)
      }
    }
    
    connectionsToRemove.forEach(sessionId => {
      this.connections.delete(sessionId)
    })
    
    if (connectionsToRemove.length > 0) {
      console.log(`Cleaned up ${connectionsToRemove.length} idle connections (pool size: ${this.connections.size})`)
    }
  }
  
  /**
   * Get pool statistics
   */
  getPoolStats() {
    const stats = {
      totalConnections: this.connections.size,
      maxConnections: this.config.maxConnections,
      utilizationPercent: (this.connections.size / this.config.maxConnections) * 100,
      connections: [] as Array<{
        sessionId: string
        createdAt: number
        lastUsed: number
        idleTime: number
        isHealthy: boolean
        connectionType: string
      }>
    }
    
    const now = Date.now()
    
    for (const [sessionId, connection] of this.connections.entries()) {
      stats.connections.push({
        sessionId,
        createdAt: connection.createdAt,
        lastUsed: connection.lastUsed,
        idleTime: now - connection.lastUsed,
        isHealthy: connection.health.isHealthy,
        connectionType: connection.health.connectionType
      })
    }
    
    return stats
  }
  
  /**
   * Close all connections and shutdown pool
   */
  shutdown() {
    console.log('Shutting down connection pool...')
    
    this.stopHealthMonitoring()
    this.stopCleanup()
    
    for (const [sessionId, connection] of this.connections.entries()) {
      connection.client.closeConnections()
    }
    
    this.connections.clear()
    console.log('Connection pool shutdown complete')
  }
}

// Singleton instance for the application
let globalConnectionPool: ADKConnectionPool | null = null

export function getConnectionPool(config?: ConnectionPoolConfig): ADKConnectionPool {
  if (!globalConnectionPool) {
    globalConnectionPool = new ADKConnectionPool(config)
  }
  return globalConnectionPool
}

export function shutdownConnectionPool() {
  if (globalConnectionPool) {
    globalConnectionPool.shutdown()
    globalConnectionPool = null
  }
}

