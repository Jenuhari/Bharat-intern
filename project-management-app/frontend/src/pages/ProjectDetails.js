import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Modal, Form, Alert, Badge, Tabs, Tab } from 'react-bootstrap';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { projectsAPI, tasksAPI, activityAPI, usersAPI } from '../services/api';

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState('');
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    assigned_to: '',
  });

  const statusColumns = {
    todo: 'To Do',
    in_progress: 'In Progress',
    done: 'Done',
  };

  const priorityColors = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
  };

  useEffect(() => {
    fetchProjectData();
    fetchUsers();
  }, [projectId]);

  const fetchProjectData = async () => {
    try {
      const [projectRes, tasksRes, activitiesRes] = await Promise.all([
        projectsAPI.getById(projectId),
        tasksAPI.getByProject(projectId),
        activityAPI.getByProject(projectId),
      ]);

      setProject(projectRes.data);
      setTasks(tasksRes.data);
      setActivities(activitiesRes.data);
    } catch (error) {
      console.error('Failed to fetch project data:', error);
      setError('Failed to load project data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleShowTaskModal = (task = null) => {
    if (task) {
      setEditingTask(task);
      setTaskFormData({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        assigned_to: task.assigned_to || '',
      });
    } else {
      setEditingTask(null);
      setTaskFormData({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        assigned_to: '',
      });
    }
    setShowTaskModal(true);
  };

  const handleCloseTaskModal = () => {
    setShowTaskModal(false);
    setEditingTask(null);
    setError('');
  };

  const handleTaskFormChange = (e) => {
    const value = e.target.value === '' ? null : e.target.value;
    setTaskFormData({
      ...taskFormData,
      [e.target.name]: value,
    });
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const submitData = {
        ...taskFormData,
        assigned_to: taskFormData.assigned_to || null,
      };

      if (editingTask) {
        await tasksAPI.update(editingTask.id, submitData);
      } else {
        await tasksAPI.create(projectId, submitData);
      }

      handleCloseTaskModal();
      fetchProjectData();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to save task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.delete(taskId);
        fetchProjectData();
      } catch (error) {
        console.error('Failed to delete task:', error);
      }
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId) return;

    const taskId = parseInt(draggableId);
    const newStatus = destination.droppableId;

    try {
      await tasksAPI.update(taskId, { status: newStatus });
      fetchProjectData();
    } catch (error) {
      console.error('Failed to update task status:', error);
    }
  };

  const getTasksByStatus = (status) => {
    return tasks.filter((task) => task.status === status);
  };

  if (loading) {
    return (
      <Container className="mt-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  if (!project) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">Project not found</Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <Row className="mb-4">
        <Col>
          <Button variant="link" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </Button>
          <h2>{project.name}</h2>
          <p className="text-muted">{project.description}</p>
        </Col>
        <Col className="text-end">
          <Button variant="primary" onClick={() => handleShowTaskModal()}>
            Add Task
          </Button>
        </Col>
      </Row>

      <Tabs defaultActiveKey="board" className="mb-3">
        <Tab eventKey="board" title="Task Board">
          <DragDropContext onDragEnd={handleDragEnd}>
            <Row>
              {Object.entries(statusColumns).map(([status, title]) => (
                <Col key={status} md={4}>
                  <Card className="mb-3">
                    <Card.Header className="bg-light">
                      <h5 className="mb-0">
                        {title} ({getTasksByStatus(status).length})
                      </h5>
                    </Card.Header>
                    <Droppable droppableId={status}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          style={{
                            minHeight: '400px',
                            backgroundColor: snapshot.isDraggingOver ? '#f8f9fa' : 'white',
                            padding: '10px',
                          }}
                        >
                          {getTasksByStatus(status).map((task, index) => (
                            <Draggable
                              key={task.id}
                              draggableId={task.id.toString()}
                              index={index}
                            >
                              {(provided, snapshot) => (
                                <Card
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className="mb-2"
                                  style={{
                                    ...provided.draggableProps.style,
                                    opacity: snapshot.isDragging ? 0.8 : 1,
                                  }}
                                >
                                  <Card.Body>
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                      <Card.Title className="h6 mb-0">
                                        {task.title}
                                      </Card.Title>
                                      <Badge bg={priorityColors[task.priority]}>
                                        {task.priority}
                                      </Badge>
                                    </div>
                                    {task.description && (
                                      <Card.Text className="small text-muted">
                                        {task.description}
                                      </Card.Text>
                                    )}
                                    {task.assignee_name && (
                                      <div className="small text-muted mb-2">
                                        Assigned to: {task.assignee_name}
                                      </div>
                                    )}
                                    <div className="d-flex gap-2">
                                      <Button
                                        size="sm"
                                        variant="outline-primary"
                                        onClick={() => handleShowTaskModal(task)}
                                      >
                                        Edit
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline-danger"
                                        onClick={() => handleDeleteTask(task.id)}
                                      >
                                        Delete
                                      </Button>
                                    </div>
                                  </Card.Body>
                                </Card>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </Card>
                </Col>
              ))}
            </Row>
          </DragDropContext>
        </Tab>

        <Tab eventKey="activities" title="Activity Log">
          <Card>
            <Card.Body>
              {activities.length === 0 ? (
                <p className="text-muted">No activities yet</p>
              ) : (
                <div>
                  {activities.map((activity) => (
                    <div key={activity.id} className="border-bottom pb-3 mb-3">
                      <div className="d-flex justify-content-between">
                        <strong>{activity.user_name}</strong>
                        <small className="text-muted">
                          {new Date(activity.timestamp).toLocaleString()}
                        </small>
                      </div>
                      <div className="text-muted">{activity.action}</div>
                      {activity.details && <div className="small">{activity.details}</div>}
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      <Modal show={showTaskModal} onHide={handleCloseTaskModal}>
        <Modal.Header closeButton>
          <Modal.Title>{editingTask ? 'Edit Task' : 'Create New Task'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleTaskSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Task Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={taskFormData.title}
                onChange={handleTaskFormChange}
                required
                placeholder="Enter task title"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={taskFormData.description}
                onChange={handleTaskFormChange}
                placeholder="Enter task description"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={taskFormData.status}
                onChange={handleTaskFormChange}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Priority</Form.Label>
              <Form.Select
                name="priority"
                value={taskFormData.priority}
                onChange={handleTaskFormChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Assign To</Form.Label>
              <Form.Select
                name="assigned_to"
                value={taskFormData.assigned_to}
                onChange={handleTaskFormChange}
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.username}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleCloseTaskModal}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                {editingTask ? 'Update Task' : 'Create Task'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default ProjectDetails;
