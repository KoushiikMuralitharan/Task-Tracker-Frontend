import { Component, inject } from '@angular/core';
import { UserService } from '../../Services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.css'
})
export class SignInComponent {
  userName: string = '';  
  password: string = '';  
  constructor(private router: Router){}
  UserService = inject(UserService);
 
  GetLoggedUserInfo(form:NgForm){
    if (form.invalid) {
      alert('Please fill out the form correctly.');
      return;
    }
    this.UserService.Login(this.userName, this.password).subscribe({
         next: (res) => {
          if (res) {
            alert('User logged in successfully.');
            this.router.navigate(['/home']);
          }
         },
         error: (error: HttpErrorResponse) => {
          if (error.status === 401 || error.status === 400) {
            alert('Invalid username or password.');
          } else if (error.status === 500) {
            alert('Internal server error.');
          } else {
            alert('Unexpected error occurred.');
          }
        }
    });
  }
}
