import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = 'https://69091bbb2d902d0651b2b65b.mockapi.io/users';

  constructor(private http: HttpClient) {}

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  create(user: User): Observable<User> {
    return this.http.post<User>(this.apiUrl, user);
  }

  update(user: User): Observable<User> {
    const id = user.id ?? user.userId;
    if (!id) {
      throw new Error('No se puede actualizar un usuario sin id');
    }
    return this.http.put<User>(`${this.apiUrl}/${id}`, user);
  }

  delete(user: User | string): Observable<void> {
    const id =
      typeof user === 'string'
        ? user
        : (user.id ?? user.userId);

    if (!id) {
      throw new Error('No se puede borrar un usuario sin id');
    }

    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
