import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Activity } from '../../../Modal/Activity';
import { ActivityInfo } from '../../../Modal/ActivityInfoModal';
import { ActivityService } from '../../../Services/activity.service';

@Component({
  selector: 'app-add-activity',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './add-activity.component.html',
  styleUrl: './add-activity.component.css'
})
export class AddActivityComponent {
  activity: Activity = new Activity();
  ActivityService = inject(ActivityService);
  activityArray: Activity[] = [];
  currentTab: string = 'new-activity';
  editMode: boolean = false;
  hour: number = 0;
  activityCount: number = 0;

  ngOnInit(): void {
    this.GetActivityInfo();
  }

  switchTab(tab: string): void {
    this.currentTab = tab;
  }

  openActivitiesTab(): void {
    this.currentTab = 'activities';
    this.GetActivitiesByUser();
  }

  clearForm(form?: NgForm): void {
    this.activity = new Activity();
    this.editMode = false;
    if (form) {
      form.resetForm({
        aTable: '',
        aDescription: '',
        aHours: 0
      });
    }
  }

  onSaveActivity(form: NgForm): void {
    if (form.invalid) {
      alert('Please fill out all required activity fields correctly.');
      return;
    }

    const taskId: number = this.ActivityService.GetCurrentTaskIdFromSession();
    if (taskId === -1) {
      alert('Please save or select a task before adding an activity.');
      return;
    }

    this.activity.taskId = taskId;
    this.ActivityService.AddActivity(this.activity).subscribe({
      next: (res) => {
        if (res) {
          this.clearForm(form);
          this.GetActivityInfo();
          alert('Activity added successfully.');
        }
      },
      error: (error: HttpErrorResponse) => {
        alert(this.extractErrorMessage(error, 'Cannot add activity.'));
      }
    });
  }

  GetActivitiesByUser(): void {
    this.activityArray = [];
    this.ActivityService.GetAllActivity().subscribe({
      next: (res) => {
        if (res) {
          this.activityArray = res;
          this.GetActivityInfo();
        }
      },
      error: (error: HttpErrorResponse) => {
        alert(this.extractErrorMessage(error, 'Cannot fetch activities.'));
      }
    });
  }

  DeleteActivity(activityId: number): void {
    if (confirm('Are you sure you want to delete this activity?')) {
      this.ActivityService.DeleteActivity(activityId).subscribe({
        next: () => {
          alert('Activity deleted successfully.');
          this.activityArray = this.activityArray.filter(
            (activity) => activity.activityId !== activityId
          );
          if (this.editMode && this.activity.activityId === activityId) {
            this.clearForm();
          }
          this.GetActivityInfo();
        },
        error: (error: HttpErrorResponse) => {
          alert(this.extractErrorMessage(error, 'Activity cannot be deleted.'));
        }
      });
    }
  }

  EditActivity(activity: Activity): void {
    this.ActivityService.GetSingleActivity(activity.activityId).subscribe({
      next: (res) => {
        this.LoadDataIntoForm(res);
      },
      error: (error: HttpErrorResponse) => {
        alert(this.extractErrorMessage(error, 'Activity cannot be fetched.'));
      }
    });
  }

  LoadDataIntoForm(act: Activity): void {
    this.currentTab = 'new-activity';
    this.activity.taskId = act.taskId;
    this.activity.activityId = act.activityId;
    this.activity.title = act.title ?? '';
    this.activity.descriptionField = act.descriptionField ?? '';
    this.activity.activityHours = act.activityHours ?? 0;
    this.editMode = true;
  }

  UpdateActivity(form: NgForm): void {
    if (form.invalid) {
      alert('Please fill out all required activity fields correctly.');
      return;
    }

    this.ActivityService.EditActivity(this.activity).subscribe({
      next: () => {
        alert('Activity updated successfully.');
        this.clearForm(form);
        this.GetActivityInfo();
        this.GetActivitiesByUser();
      },
      error: (error: HttpErrorResponse) => {
        alert(this.extractErrorMessage(error, 'Activity cannot be updated.'));
      }
    });
  }

  GetActivityInfo(): void {
    this.ActivityService.GetActivityInfo().subscribe({
      next: (res: ActivityInfo) => {
        this.activityCount = res.activityCount;
        this.hour = res.totalActivityHours;
      },
      error: (error: HttpErrorResponse) => {
        alert(this.extractErrorMessage(error, 'Activity summary cannot be fetched.'));
      }
    });
  }

  private extractErrorMessage(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 500) {
      return 'Internal server error.';
    }
    if (typeof error.error === 'string' && error.error.trim()) {
      return error.error;
    }
    if (error.error?.detail) {
      return error.error.detail;
    }
    if (error.error?.title) {
      return error.error.title;
    }
    return fallback;
  }
}
