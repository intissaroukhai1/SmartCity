import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDto, CreateUserDto, UpdateUserDto } from './../models/user.model';
import { Signalement } from './../models/signalement.model';
import { AdminStats } from './../models/admin-stats.model';
import { ProfileDto } from './../models/profile.model';
import { CategoryDto, CreateCategoryDto, UpdateCategoryDto } from './../models/category.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7239/api';

  getUsers(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(`${this.apiUrl}/User`);
  }

  getUserById(id: number): Observable<UserDto> {
    return this.http.get<UserDto>(`${this.apiUrl}/User/${id}`);
  }

  addUser(user: CreateUserDto): Observable<UserDto> {
    return this.http.post<UserDto>(`${this.apiUrl}/User`, user);
  }

  updateUser(id: number, user: UpdateUserDto): Observable<UserDto> {
    return this.http.put<UserDto>(`${this.apiUrl}/User/${id}`, user);
  }

  deleteUser(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/User/${id}`);
  }

  getStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.apiUrl}/AdminStats`);
  }

  getAllSignalements(): Observable<Signalement[]> {
    return this.http.get<Signalement[]>(`${this.apiUrl}/Signalement`);
  }

  getCategories(): Observable<CategoryDto[]> {
    return this.http.get<CategoryDto[]>(`${this.apiUrl}/Category`);
  }

  getCategoryById(id: number): Observable<CategoryDto> {
    return this.http.get<CategoryDto>(`${this.apiUrl}/Category/${id}`);
  }

  addCategory(category: CreateCategoryDto): Observable<CategoryDto> {
    return this.http.post<CategoryDto>(`${this.apiUrl}/Category`, category);
  }

  updateCategory(id: number, category: UpdateCategoryDto): Observable<CategoryDto> {
    return this.http.put<CategoryDto>(`${this.apiUrl}/Category/${id}`, category);
  }

  deleteCategory(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/Category/${id}`);
  }

  getMyProfile(): Observable<ProfileDto> {
    return this.http.get<ProfileDto>(`${this.apiUrl}/Profile`);
  }

  uploadProfilePhoto(file: File): Observable<{ message: string; photoUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<{ message: string; photoUrl: string }>(
      `${this.apiUrl}/Profile/upload-photo`,
      formData
    );
  }
}