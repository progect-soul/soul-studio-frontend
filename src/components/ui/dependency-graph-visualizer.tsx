"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { GitBranch, Package, ArrowRight, Zap } from "lucide-react"

interface DependencyNode {
  id: string
  name: string
  version: string
  type: "direct" | "peer" | "dev"
  dependencies?: string[]
  size?: number
}

interface DependencyGraphVisualizerProps {
  dependencies: DependencyNode[]
  onNodeClick?: (node: DependencyNode) => void
  className?: string
}

const typeColors = {
  direct: "bg-blue-100 text-blue-800",
  peer: "bg-green-100 text-green-800",
  dev: "bg-orange-100 text-orange-800",
}

const typeIcons = {
  direct: Package,
  peer: GitBranch,
  dev: Zap,
}

export function DependencyGraphVisualizer({
  dependencies,
  onNodeClick,
  className,
}: DependencyGraphVisualizerProps): React.ReactElement {
  const [selectedNode, setSelectedNode] = React.useState<string | null>(null)

  const handleNodeClick = (node: DependencyNode): void => {
    setSelectedNode(node.id === selectedNode ? null : node.id)
    onNodeClick?.(node)
  }

  const getConnectedNodes = (nodeId: string): string[] => {
    const node = dependencies.find(d => d.id === nodeId)
    return node?.dependencies || []
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Badge className={typeColors.direct}>
            <Package className="w-3 h-3 mr-1" />
            Direct ({dependencies.filter(d => d.type === "direct").length})
          </Badge>
          <Badge className={typeColors.peer}>
            <GitBranch className="w-3 h-3 mr-1" />
            Peer ({dependencies.filter(d => d.type === "peer").length})
          </Badge>
          <Badge className={typeColors.dev}>
            <Zap className="w-3 h-3 mr-1" />
            Dev ({dependencies.filter(d => d.type === "dev").length})
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dependencies.map((node) => {
          const Icon = typeIcons[node.type]
          const isSelected = selectedNode === node.id
          const connectedNodes = getConnectedNodes(node.id)
          
          return (
            <Card
              key={node.id}
              className={cn(
                "cursor-pointer transition-all duration-200 hover:shadow-md",
                isSelected && "ring-2 ring-primary"
              )}
              onClick={() => handleNodeClick(node)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <CardTitle className="text-sm truncate">{node.name}</CardTitle>
                  </div>
                  <Badge className={cn("text-xs flex-shrink-0", typeColors[node.type])}>
                    {node.type}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">v{node.version}</p>
              </CardHeader>
              
              <CardContent className="pt-0">
                {node.size && (
                  <div className="flex justify-between text-xs mb-3">
                    <span className="text-muted-foreground">Bundle size:</span>
                    <span className="font-mono">{(node.size / 1024).toFixed(1)}KB</span>
                  </div>
                )}
                
                {connectedNodes.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ArrowRight className="h-3 w-3" />
                      <span>Dependencies ({connectedNodes.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {connectedNodes.slice(0, 3).map((depId) => {
                        const dep = dependencies.find(d => d.id === depId)
                        return dep ? (
                          <Badge key={depId} variant="outline" className="text-xs">
                            {dep.name}
                          </Badge>
                        ) : null
                      })}
                      {connectedNodes.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{connectedNodes.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
                
                {connectedNodes.length === 0 && (
                  <p className="text-xs text-muted-foreground">No dependencies</p>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {selectedNode && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Dependency Details</CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const node = dependencies.find(d => d.id === selectedNode)
              if (!node) return null
              
              const connectedNodes = getConnectedNodes(node.id)
              const Icon = typeIcons[node.type]
              
              return (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Icon className="h-6 w-6" />
                    <div>
                      <h3 className="font-semibold">{node.name}</h3>
                      <p className="text-sm text-muted-foreground">Version {node.version}</p>
                    </div>
                    <Badge className={typeColors[node.type]}>{node.type}</Badge>
                  </div>
                  
                  {node.size && (
                    <div className="flex justify-between py-2 border-t">
                      <span className="text-sm text-muted-foreground">Bundle Size:</span>
                      <span className="text-sm font-mono">{(node.size / 1024).toFixed(1)}KB</span>
                    </div>
                  )}
                  
                  {connectedNodes.length > 0 && (
                    <div className="border-t pt-4">
                      <h4 className="font-medium mb-2">Dependencies ({connectedNodes.length})</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {connectedNodes.map((depId) => {
                          const dep = dependencies.find(d => d.id === depId)
                          return dep ? (
                            <Button
                              key={depId}
                              variant="outline"
                              size="sm"
                              className="justify-start h-auto p-2"
                              onClick={() => setSelectedNode(dep.id)}
                            >
                              <div className="text-left">
                                <div className="text-xs font-medium">{dep.name}</div>
                                <div className="text-xs text-muted-foreground">v{dep.version}</div>
                              </div>
                            </Button>
                          ) : null
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  )
}