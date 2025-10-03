import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabase';

export async function GET() {
  try {
    // Query tasks from the database
    // The tasks table has: task_id (uuid), status (text), input_topic (text), timestamp (timestamptz)
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('*')
      .order('timestamp', { ascending: false });

    if (error) {
      console.error('Error fetching tasks:', error);

      // If the table doesn't exist or there's a schema issue, return empty tasks
      if (error.code === '42P01' || error.code === '42703' || error.message.includes('relation') || error.message.includes('does not exist') || error.message.includes('column')) {
        console.log('Tasks table schema issue, returning empty tasks');
        return NextResponse.json({
          tasks: []
        });
      }

      return NextResponse.json(
        { error: 'Failed to fetch tasks' },
        { status: 500 }
      );
    }

    // Transform the tasks to match the expected format
    const transformedTasks = (tasks || []).map(task => ({
      task_id: task.task_id,
      status: task.status || 'unknown',
      input_topic: task.input_topic || 'Unknown topic',
      timestamp: task.timestamp || new Date().toISOString(),
      result: task.result || null
    }));

    return NextResponse.json({
      tasks: transformedTasks
    });

  } catch (error) {
    console.error('Unexpected error in tasks API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    let userId: string | null = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      // Verify the token with Supabase
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);
      
      if (authError || !user) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        );
      }
      
      userId = user.id;
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { input_topic, status = 'pending', result = null } = body;

    if (!input_topic) {
      return NextResponse.json(
        { error: 'input_topic is required' },
        { status: 400 }
      );
    }

    // Create a new task (matching the existing schema)
    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        task_id: crypto.randomUUID(),
        input_topic,
        status,
        timestamp: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating task:', error);
      return NextResponse.json(
        { error: 'Failed to create task' },
        { status: 500 }
      );
    }

    // Transform the response to match expected format
    const transformedTask = {
      task_id: task.task_id,
      status: task.status,
      input_topic: task.input_topic,
      timestamp: task.timestamp,
      result: null
    };

    return NextResponse.json(transformedTask, { status: 201 });

  } catch (error) {
    console.error('Unexpected error in tasks POST API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
