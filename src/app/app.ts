import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Login } from './login/login';

interface HelloResponse {
  message: string;
  timestamp: string;
}

@Component({
  imports: [RouterOutlet, Login],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private http = inject(HttpClient);
  apiMessage = signal<string>('');
  timeline = signal<any[]>([]);

  ngOnInit() {
    this.http.get<HelloResponse>('http://localhost:3000/mohit')
      .subscribe({
        next: (data) => {
          this.apiMessage.set(data.message);
          this.timeline.update((list) => [data, ...list]);
        },
        error: (err) => console.error('API Error:', err)
      });
  }
}