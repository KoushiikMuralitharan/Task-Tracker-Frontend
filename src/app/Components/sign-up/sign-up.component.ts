import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { User } from '../../Modal/User';
import { UserService } from '../../Services/user.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.css'
})
export class SignUpComponent {
    constructor(private router: Router){}
    UserService = inject(UserService);
    user:User = new User();

    onSaveUser(form:NgForm) {
      if (form.invalid) {
        alert('Please fill out the form correctly.');
        return;
      }
      this.UserService.Adduser(this.user).subscribe({
        next: () => {
          alert('User created successfully.');
          this.router.navigate(['/home']);
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 400 || error.status === 409) {
            alert('Account cannot be created: ' + (error.error?.detail || error.error?.title || error.message));
          } else if (error.status === 500) {
            alert('Internal server error.');
          } else {
            alert('Unexpected error occurred.');
          }
        }
      });
    }
}
