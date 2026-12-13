import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { Activity } from '../Modal/Activity';
import { ActivityInfo } from '../Modal/ActivityInfoModal';

@Injectable({
  providedIn: 'root'
})
export class ActivityService {
  constructor(private http: HttpClient) {}

  AddActivity(obj: Activity): Observable<Activity> {
    return this.http.post<Activity>(environment.ACTIVITY_API_URL, {
      taskId: obj.taskId,
      title: obj.title,
      descriptionField: obj.descriptionField,
      activityHours: obj.activityHours
    });
  }

  GetActivity(taskId: number): Observable<Activity[]> {
    return this.http.get<Activity[]>(`${environment.ACTIVITY_API_URL}/by-task/${taskId}`);
  }

  GetSingleActivity(activityId: number): Observable<Activity> {
    return this.http.get<Activity>(`${environment.ACTIVITY_API_URL}/${activityId}`);
  }

  GetAllActivity(): Observable<Activity[]> {
    return this.http.get<Activity[]>(environment.ACTIVITY_API_URL);
  }

  GetCurrentTaskIdFromSession(): number {
    const taskId = sessionStorage.getItem('CurrentTaskId');
    return taskId ? parseInt(JSON.parse(taskId), 10) : -1;
  }

  DeleteActivity(activityId: number): Observable<void> {
    return this.http.delete<void>(`${environment.ACTIVITY_API_URL}/${activityId}`);
  }

  EditActivity(activity: Activity): Observable<void> {
    return this.http.put<void>(`${environment.ACTIVITY_API_URL}/${activity.activityId}`, {
      title: activity.title,
      descriptionField: activity.descriptionField,
      activityHours: activity.activityHours
    });
  }

  GetActivityInfo(): Observable<ActivityInfo> {
    return this.http.get<ActivityInfo>(`${environment.ACTIVITY_API_URL}/summary`);
  }
}
