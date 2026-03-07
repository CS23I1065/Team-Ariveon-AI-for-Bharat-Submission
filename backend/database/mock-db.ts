/**
 * Mock Database for Prototype
 * Simulates database operations using in-memory storage
 * This allows us to keep existing code structure while removing database dependency
 */

import { simpleStorage } from '../lib/simple-storage';
import { v4 as uuidv4 } from 'uuid';

interface PreparedStatement {
  run: (...params: any[]) => any;
  get: (...params: any[]) => any;
  all: (...params: any[]) => any[];
}

class MockDatabase {
  prepare(sql: string): PreparedStatement {
    return {
      run: (...params: any[]) => {
        return this.executeWrite(sql, params);
      },
      get: (...params: any[]) => {
        return this.executeRead(sql, params);
      },
      all: (...params: any[]) => {
        return this.executeReadAll(sql, params);
      },
    };
  }

  private executeWrite(sql: string, params: any[]): any {
    const lowerSql = sql.toLowerCase();

    // INSERT INTO workflows
    if (lowerSql.includes('insert into workflows')) {
      const [id, user_id, user_intent, status, metadata] = params;
      simpleStorage.saveWorkflow({
        id,
        user_id,
        user_intent,
        status,
        metadata,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      return { changes: 1 };
    }

    // INSERT INTO workflow_nodes
    if (lowerSql.includes('insert into workflow_nodes')) {
      const [id, workflow_id, node_type, order_index, input_data, status, retry_count] = params;
      simpleStorage.saveWorkflowNode({
        id,
        workflow_id,
        node_type,
        order_index,
        input_data,
        status,
        created_at: new Date().toISOString(),
      });
      return { changes: 1 };
    }

    // INSERT INTO subtopics
    if (lowerSql.includes('insert into subtopics')) {
      const [id, workflow_id, title, description, order_index, status, mastery_level] = params;
      simpleStorage.saveSubtopic({
        id,
        workflow_id,
        title,
        description,
        order_index,
        status: status || 'pending',
        mastery_level: mastery_level || 0,
        created_at: new Date().toISOString(),
      });
      return { changes: 1 };
    }

    // INSERT INTO tutor_sessions
    if (lowerSql.includes('insert into tutor_sessions')) {
      const [id, workflow_id, subtopic_id, user_id, context, status] = params;
      simpleStorage.saveTutorSession({
        id,
        workflow_id,
        subtopic_id,
        user_id,
        messages: [],
        context,
        status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      return { changes: 1 };
    }

    // INSERT INTO practice_attempts
    if (lowerSql.includes('insert into practice_attempts')) {
      const [id, subtopic_id, user_id, problems, status] = params;
      simpleStorage.savePracticeAttempt({
        id,
        subtopic_id,
        user_id,
        problems,
        answers: [],
        status,
        created_at: new Date().toISOString(),
      });
      return { changes: 1 };
    }

    // INSERT INTO evaluations
    if (lowerSql.includes('insert into evaluations')) {
      const [id, attempt_id, subtopic_id, results, score, passed] = params;
      simpleStorage.saveEvaluation({
        id,
        attempt_id,
        subtopic_id,
        results,
        score,
        passed,
        created_at: new Date().toISOString(),
      });
      return { changes: 1 };
    }

    // INSERT INTO mistakes
    if (lowerSql.includes('insert into mistakes')) {
      const [id, evaluation_id, subtopic_id, problem_data, user_answer, correct_answer, analysis, remediation_plan] = params;
      simpleStorage.saveMistake({
        id,
        evaluation_id,
        subtopic_id,
        problem_data,
        user_answer,
        correct_answer,
        analysis,
        remediation_plan,
        created_at: new Date().toISOString(),
      });
      return { changes: 1 };
    }

    // UPDATE workflows
    if (lowerSql.includes('update workflows')) {
      const workflowId = params[params.length - 1];
      const workflow = simpleStorage.getWorkflow(workflowId);
      
      if (!workflow) {
        return { changes: 0 };
      }

      const updates: any = {};
      
      // Parse SET clause to extract field updates
      if (lowerSql.includes('status = ?')) {
        updates.status = params[0];
      }
      if (lowerSql.includes('current_node_id = ?')) {
        const statusIndex = lowerSql.includes('status = ?') ? 1 : 0;
        updates.current_node_id = params[statusIndex];
      }
      if (lowerSql.includes('generated_roadmap = ?')) {
        const idx = params.findIndex(p => typeof p === 'string' && (p.startsWith('{') || p.startsWith('[')));
        if (idx >= 0) updates.generated_roadmap = params[idx];
      }
      if (lowerSql.includes('metadata = ?')) {
        const idx = params.findIndex(p => typeof p === 'string' && (p.startsWith('{') || p.startsWith('[')));
        if (idx >= 0) updates.metadata = params[idx];
      }
      if (lowerSql.includes('completed_at = ?')) {
        updates.completed_at = new Date().toISOString();
      }

      simpleStorage.updateWorkflow(workflowId, updates);
      return { changes: 1 };
    }

    // UPDATE workflow_nodes
    if (lowerSql.includes('update workflow_nodes')) {
      const nodeId = params[params.length - 1];
      const node = simpleStorage.getWorkflowNode(nodeId);
      
      if (!node) {
        return { changes: 0 };
      }

      const updates: any = {};
      
      if (lowerSql.includes('status = ?')) {
        updates.status = params[0];
      }
      if (lowerSql.includes('output_data = ?')) {
        updates.output_data = params[lowerSql.includes('status = ?') ? 1 : 0];
      }
      if (lowerSql.includes('error_message = ?')) {
        updates.error_message = params[params.length - 2];
      }
      if (lowerSql.includes('executed_at = ?')) {
        updates.executed_at = new Date().toISOString();
      }

      simpleStorage.updateWorkflowNode(nodeId, updates);
      return { changes: 1 };
    }

    // UPDATE subtopics
    if (lowerSql.includes('update subtopics')) {
      const subtopicId = params[params.length - 1];
      const subtopic = simpleStorage.getSubtopic(subtopicId);
      
      if (!subtopic) {
        return { changes: 0 };
      }

      const updates: any = {};
      
      if (lowerSql.includes('status = ?')) {
        updates.status = params[0];
      }
      if (lowerSql.includes('mastery_level = ?')) {
        const idx = lowerSql.includes('status = ?') ? 1 : 0;
        updates.mastery_level = params[idx];
      }

      simpleStorage.updateSubtopic(subtopicId, updates);
      return { changes: 1 };
    }

    // UPDATE tutor_sessions
    if (lowerSql.includes('update tutor_sessions')) {
      const sessionId = params[params.length - 1];
      const session = simpleStorage.getTutorSession(sessionId);
      
      if (!session) {
        return { changes: 0 };
      }

      const updates: any = {};
      
      if (lowerSql.includes('messages = ?')) {
        updates.messages = params[0];
      }
      if (lowerSql.includes('status = ?')) {
        const idx = lowerSql.includes('messages = ?') ? 1 : 0;
        updates.status = params[idx];
      }

      simpleStorage.updateTutorSession(sessionId, updates);
      return { changes: 1 };
    }

    // UPDATE practice_attempts
    if (lowerSql.includes('update practice_attempts')) {
      const attemptId = params[params.length - 1];
      const attempt = simpleStorage.getPracticeAttempt(attemptId);
      
      if (!attempt) {
        return { changes: 0 };
      }

      const updates: any = {};
      
      if (lowerSql.includes('answers = ?')) {
        updates.answers = params[0];
      }
      if (lowerSql.includes('status = ?')) {
        updates.status = params[lowerSql.includes('answers = ?') ? 1 : 0];
      }
      if (lowerSql.includes('score = ?')) {
        updates.score = params[lowerSql.includes('answers = ?') ? 1 : 0];
      }
      if (lowerSql.includes('submitted_at = ?')) {
        updates.submitted_at = new Date().toISOString();
      }

      simpleStorage.updatePracticeAttempt(attemptId, updates);
      return { changes: 1 };
    }

    // DELETE FROM workflows
    if (lowerSql.includes('delete from workflows')) {
      const workflowId = params[0];
      simpleStorage.deleteWorkflow(workflowId);
      return { changes: 1 };
    }

    console.log('Unknown SQL write operation:', sql);
    return { changes: 0 };
  }

  private executeRead(sql: string, params: any[]): any {
    const lowerSql = sql.toLowerCase();

    // SELECT * FROM workflows WHERE id = ?
    if (lowerSql.includes('select * from workflows where id = ?')) {
      return simpleStorage.getWorkflow(params[0]);
    }

    // SELECT * FROM workflows WHERE user_id = ?
    if (lowerSql.includes('from workflows') && lowerSql.includes('where user_id = ?')) {
      const workflows = simpleStorage.getAllWorkflows(params[0]);
      return workflows[0];
    }

    // SELECT * FROM workflow_nodes WHERE id = ?
    if (lowerSql.includes('select * from workflow_nodes where id = ?')) {
      return simpleStorage.getWorkflowNode(params[0]);
    }

    // SELECT * FROM subtopics WHERE id = ?
    if (lowerSql.includes('select * from subtopics where id = ?')) {
      return simpleStorage.getSubtopic(params[0]);
    }

    // SELECT * FROM tutor_sessions WHERE id = ?
    if (lowerSql.includes('select * from tutor_sessions where id = ?')) {
      return simpleStorage.getTutorSession(params[0]);
    }

    // SELECT * FROM practice_attempts WHERE id = ?
    if (lowerSql.includes('select * from practice_attempts where id = ?')) {
      return simpleStorage.getPracticeAttempt(params[0]);
    }

    // SELECT * FROM evaluations WHERE attempt_id = ?
    if (lowerSql.includes('from evaluations where attempt_id = ?')) {
      return simpleStorage.getAttemptEvaluation(params[0]);
    }

    // SELECT user_id FROM workflows WHERE id = ?
    if (lowerSql.includes('select user_id from workflows where id = ?')) {
      const workflow = simpleStorage.getWorkflow(params[0]);
      return workflow ? { user_id: workflow.user_id } : undefined;
    }

    // SELECT workflow_id FROM subtopics WHERE id = ?
    if (lowerSql.includes('select workflow_id from subtopics where id = ?')) {
      const subtopic = simpleStorage.getSubtopic(params[0]);
      return subtopic ? { workflow_id: subtopic.workflow_id } : undefined;
    }

    // SELECT order_index FROM workflow_nodes WHERE id = ?
    if (lowerSql.includes('select order_index from workflow_nodes where id = ?')) {
      const node = simpleStorage.getWorkflowNode(params[0]);
      return node ? { order_index: node.order_index } : undefined;
    }

    // Complex queries - workflow progress
    if (lowerSql.includes('count(distinct wn.id) as total_nodes')) {
      const workflowId = params[0];
      const nodes = simpleStorage.getWorkflowNodes(workflowId);
      const subtopics = simpleStorage.getWorkflowSubtopics(workflowId);
      
      return {
        total_nodes: nodes.length,
        completed_nodes: nodes.filter(n => n.status === 'completed').length,
        total_subtopics: subtopics.length,
        completed_subtopics: subtopics.filter(st => st.status === 'completed').length,
        avg_confidence: subtopics.reduce((sum, st) => sum + st.mastery_level, 0) / (subtopics.length || 1),
        total_time_spent: 0,
      };
    }

    console.log('Unknown SQL read operation:', sql);
    return undefined;
  }

  private executeReadAll(sql: string, params: any[]): any[] {
    const lowerSql = sql.toLowerCase();

    // SELECT * FROM workflows WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?
    if (lowerSql.includes('from workflows') && lowerSql.includes('where user_id = ?')) {
      const workflows = simpleStorage.getAllWorkflows(params[0]);
      const limit = params[1] || 20;
      const offset = params[2] || 0;
      return workflows.slice(offset, offset + limit);
    }

    // SELECT * FROM subtopics WHERE workflow_id = ? ORDER BY order_index
    if (lowerSql.includes('from subtopics where workflow_id = ?')) {
      return simpleStorage.getWorkflowSubtopics(params[0]);
    }

    // SELECT * FROM workflow_nodes WHERE workflow_id = ? ORDER BY order_index
    if (lowerSql.includes('from workflow_nodes where workflow_id = ?')) {
      return simpleStorage.getWorkflowNodes(params[0]);
    }

    // SELECT * FROM tutor_sessions WHERE workflow_id = ?
    if (lowerSql.includes('from tutor_sessions where workflow_id = ?')) {
      const sessions = simpleStorage.getAllTutorSessions();
      return sessions.filter(s => s.workflow_id === params[0]);
    }

    // SELECT * FROM tutor_sessions WHERE subtopic_id = ?
    if (lowerSql.includes('from tutor_sessions where subtopic_id = ?')) {
      const sessions = simpleStorage.getAllTutorSessions();
      return sessions.filter(s => s.subtopic_id === params[0]);
    }

    // SELECT * FROM practice_attempts WHERE subtopic_id = ?
    if (lowerSql.includes('from practice_attempts where subtopic_id = ?')) {
      return simpleStorage.getSubtopicAttempts(params[0]);
    }

    // SELECT * FROM evaluations WHERE subtopic_id = ?
    if (lowerSql.includes('from evaluations where subtopic_id = ?')) {
      return simpleStorage.getSubtopicEvaluations(params[0]);
    }

    // SELECT * FROM mistakes WHERE evaluation_id = ?
    if (lowerSql.includes('from mistakes where evaluation_id = ?')) {
      return simpleStorage.getEvaluationMistakes(params[0]);
    }

    // SELECT * FROM mistakes WHERE subtopic_id = ?
    if (lowerSql.includes('from mistakes where subtopic_id = ?')) {
      return simpleStorage.getSubtopicMistakes(params[0]);
    }

    // Workflow summaries
    if (lowerSql.includes('count(distinct s.id) as total_topics')) {
      const userId = params[0];
      const workflows = simpleStorage.getAllWorkflows(userId);
      
      return workflows.map(w => {
        const subtopics = simpleStorage.getWorkflowSubtopics(w.id);
        const completedSubtopics = subtopics.filter(st => st.status === 'completed');
        
        return {
          id: w.id,
          user_intent: w.user_intent,
          status: w.status,
          total_topics: subtopics.length,
          completed_topics: completedSubtopics.length,
          created_at: w.created_at,
          updated_at: w.updated_at,
        };
      });
    }

    console.log('Unknown SQL read all operation:', sql);
    return [];
  }
}

// Export mock database instance
export const db = new MockDatabase();
