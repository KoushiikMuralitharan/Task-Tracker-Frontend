import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { Task } from '../Modal/Task';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  constructor(private http: HttpClient) {}

  AddTask(obj: Task): Observable<Task> {
    return this.http.post<Task>(environment.TASK_API_URL, {
      clientName: obj.clientName,
      projectName: obj.projectName,
      title: obj.title,
      eta: obj.eta,
      taskDate: obj.taskDate,
      assignedTo: obj.assignedTo,
      assignedBy: obj.assignedBy,
      supportType: obj.supportType,
      priorityType: obj.priorityType,
      descriptionField: obj.descriptionField
    });
  }

  DeleteTask(taskId: number): Observable<void> {
    return this.http.delete<void>(`${environment.TASK_API_URL}/${taskId}`);
  }

  GetTask(date?: string): Observable<Task[]> {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }
    return this.http.get<Task[]>(environment.TASK_API_URL, { params });
  }

  GetTaskEditStatusFromSession(): number {
    const editId = sessionStorage.getItem('editForTask');
    return editId ? parseInt(editId, 10) : -1;
  }

  GetEditTask(taskId: number): Observable<Task> {
    return this.http.get<Task>(`${environment.TASK_API_URL}/${taskId}`);
  }

  EditTask(task: Task): Observable<void> {
    return this.http.put<void>(`${environment.TASK_API_URL}/${task.taskId}`, {
      clientName: task.clientName,
      projectName: task.projectName,
      title: task.title,
      eta: task.eta,
      taskDate: task.taskDate,
      assignedTo: task.assignedTo,
      assignedBy: task.assignedBy,
      supportType: task.supportType,
      priorityType: task.priorityType,
      descriptionField: task.descriptionField
    });
  }

  TotalTaskCount(): Observable<{ totalTasks: number }> {
    return this.http.get<{ totalTasks: number }>(`${environment.TASK_API_URL}/count`);
  }
}
