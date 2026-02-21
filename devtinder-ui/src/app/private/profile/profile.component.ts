import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService, User } from '../../services/api.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  user: User = { firstName: '', lastName: '', email: '' };
  edit = { firstName: '', lastName: '', age: undefined as number | undefined };

  pw = { old: '', new: '', confirm: '' };

  loading     = true;
  editLoading = false;
  editError   = '';
  editSuccess = false;

  pwLoading = false;
  pwError   = '';
  pwSuccess = '';

  connectionCount = 0;
  requestCount    = 0;

  // ── Photo ──────────────────────────────────────────────────────
  photoUploading = false;
  photoError     = '';
  photoSuccess   = false;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit(): void {
    forkJoin({
      profile:     this.api.getProfile(),
      connections: this.api.getConnections(),
      requests:    this.api.getRequests(),
    }).subscribe({
      next: ({ profile, connections, requests }) => {
        this.user            = profile;
        this.connectionCount = connections.connections.length;
        this.requestCount    = requests.requests.length;
        this.edit = {
          firstName: profile.firstName,
          lastName:  profile.lastName,
          age:       profile.age,
        };
        this.loading = false;
      },
      error: () => {
        this.router.navigateByUrl('/login');
      }
    });
  }

  // ── Edit Profile ───────────────────────────────────────────────
  saveProfile(): void {
    this.editError   = '';
    this.editSuccess = false;
    this.editLoading = true;

    this.api.editProfile(this.edit).subscribe({
      next: ({ user }) => {
        this.user        = { ...this.user, ...user };
        this.editLoading = false;
        this.editSuccess = true;
        setTimeout(() => (this.editSuccess = false), 3000);
      },
      error: (err) => {
        this.editLoading = false;
        this.editError   = err.error?.error || 'Failed to save profile.';
      }
    });
  }

  cancelEdit(): void {
    this.edit = {
      firstName: this.user.firstName,
      lastName:  this.user.lastName,
      age:       this.user.age,
    };
    this.editError   = '';
    this.editSuccess = false;
  }

  // ── Change Password ────────────────────────────────────────────
  changePassword(): void {
    this.pwError   = '';
    this.pwSuccess = '';

    if (!this.pw.old || !this.pw.new || !this.pw.confirm) {
      this.pwError = 'All password fields are required.';
      return;
    }
    if (this.pw.new !== this.pw.confirm) {
      this.pwError = 'New passwords do not match.';
      return;
    }

    this.pwLoading = true;

    this.api.updatePassword({
      oldPassword:     this.pw.old,
      newPassword:     this.pw.new,
      confirmPassword: this.pw.confirm,
    }).subscribe({
      next: () => {
        this.pwLoading = false;
        this.pwSuccess = 'Password updated successfully!';
        this.pw = { old: '', new: '', confirm: '' };
        setTimeout(() => (this.pwSuccess = ''), 3000);
      },
      error: (err) => {
        this.pwLoading = false;
        this.pwError   = err.error?.error || 'Failed to update password.';
      }
    });
  }

  // ── Profile Photo ──────────────────────────────────────────────
  onPhotoSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      this.photoError = 'File too large. Max size is 3 MB.';
      return;
    }

    this.photoError     = '';
    this.photoSuccess   = false;
    this.photoUploading = true;

    this.api.uploadPhoto(file).subscribe({
      next: ({ photoUrl }) => {
        this.user.photoUrl  = photoUrl;
        this.photoUploading = false;
        this.photoSuccess   = true;
        setTimeout(() => (this.photoSuccess = false), 3000);
      },
      error: (err) => {
        this.photoUploading = false;
        this.photoError     = err.error?.error || 'Upload failed. Please try again.';
      }
    });
  }

  removePhoto(): void {
    this.photoError     = '';
    this.photoUploading = true;

    this.api.removePhoto().subscribe({
      next: () => {
        this.user.photoUrl  = undefined;
        this.photoUploading = false;
      },
      error: (err) => {
        this.photoUploading = false;
        this.photoError     = err.error?.error || 'Failed to remove photo.';
      }
    });
  }

  // ── Logout ─────────────────────────────────────────────────────
  logout(): void {
    this.api.logout().subscribe({
      next:  () => this.router.navigateByUrl('/login'),
      error: () => this.router.navigateByUrl('/login'),
    });
  }
}
