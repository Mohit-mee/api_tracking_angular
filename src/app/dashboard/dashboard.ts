import { Component, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface HelloResponse {
method: string;
endpoint: string;
descriptions: string;
status: string;
id:number;
statusCode:number;
latencyMs:number;
service:string;
}

export type CheckStatus = 'passed' | 'failed' | 'flaky';

export interface ApiCheck {
  id: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  service: string;
  status: CheckStatus;
  statusCode: number;
  latencyMs: number;
  lastRun: string;
  aiSummary: string;
  expectedJson: string;
  actualJson: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  // Interactive filter & search signals
  activeFilter = signal<'all' | CheckStatus>('all');
  searchQuery = signal('');
 checks = signal<HelloResponse[]>([]);
  replayingId = signal<string | null>(null);
  http = inject(HttpClient);

  ngOnInit() {
    this.http.get<HelloResponse[]>('http://localhost:3000/all_data')
      .subscribe({
        next: (data) => {
         this.checks.update((list) => [...data, ...list]);
    console.log('API Response:', data[0]?.endpoint);
        },
        error: (err) => console.error('API Error:', err)
      });
  }

  // Mock live telemetry (ready to swap with your Node.js API later)
  // checks = signal<ApiCheck[]>([
  //   {
  //     id: 'CHK-101',
  //     endpoint: '/api/v2/payments/webhook',
  //     method: 'POST',
  //     service: 'Billing Core',
  //     status: 'failed',
  //     statusCode: 500,
  //     latencyMs: 842,
  //     lastRun: '2m ago',
  //     aiSummary: 'Schema Drift: Field "currency_code" returned null instead of ISO string "USD".',
  //     expectedJson: '{\n  "status": "settled",\n  "currency_code": "USD",\n  "amount": 4900\n}',
  //     actualJson: '{\n  "status": "settled",\n  "currency_code": null,\n  "amount": 4900\n}',
  //   },
  //   {
  //     id: 'CHK-102',
  //     endpoint: '/api/v2/auth/login',
  //     method: 'POST',
  //     service: 'Identity',
  //     status: 'passed',
  //     statusCode: 200,
  //     latencyMs: 118,
  //     lastRun: 'Just now',
  //     aiSummary: 'All JWT claims and response headers match contract.',
  //     expectedJson: '{\n  "authenticated": true,\n  "role": "admin"\n}',
  //     actualJson: '{\n  "authenticated": true,\n  "role": "admin"\n}',
  //   },
  //   {
  //     id: 'CHK-103',
  //     endpoint: '/api/v2/subscriptions/renew',
  //     method: 'PUT',
  //     service: 'Cron Worker',
  //     status: 'flaky',
  //     statusCode: 429,
  //     latencyMs: 1290,
  //     lastRun: '5m ago',
  //     aiSummary: 'Intermittent Rate Limit: Failed 2 of last 5 runs during peak webhook burst.',
  //     expectedJson: '{\n  "renewed": true,\n  "next_cycle": "2027-01-12"\n}',
  //     actualJson: '{\n  "error": "Too Many Requests",\n  "retry_after": 30\n}',
  //   },
  //   {
  //     id: 'CHK-104',
  //     endpoint: '/api/v2/users/profile',
  //     method: 'GET',
  //     service: 'User Service',
  //     status: 'passed',
  //     statusCode: 200,
  //     latencyMs: 94,
  //     lastRun: '1m ago',
  //     aiSummary: 'Response within SLA (< 150ms) and schema verified.',
  //     expectedJson: '{\n  "id": "usr_882",\n  "plan": "pro"\n}',
  //     actualJson: '{\n  "id": "usr_882",\n  "plan": "pro"\n}',
  //   },
  //   {
  //     id: 'CHK-105',
  //     endpoint: '/api/v2/invoices/export',
  //     method: 'GET',
  //     service: 'Reporting',
  //     status: 'failed',
  //     statusCode: 504,
  //     latencyMs: 3120,
  //     lastRun: '9m ago',
  //     aiSummary: 'Gateway Timeout: Unindexed SQL JOIN on transactions table exceeded 3s limit.',
  //     expectedJson: '{\n  "file_url": "https://cdn.app/inv_99.pdf"\n}',
  //     actualJson: '{\n  "error": "504 Gateway Timeout"\n}',
  //   },
  // ]);

  // Currently inspected item
  selectedCheck = signal<HelloResponse | null>(this.checks()[0]);

  // Derived KPI Signals (auto-recalculate whenever checks() changes)
  passRate = computed(() => {
    const list = this.checks();
    const passed = list.filter((c) => c.status === 'passed').length;
    return Math.round((passed / list.length) * 100);
  });

  avgLatency = computed(() => {
    const list = this.checks();
    const total = list.reduce((sum, c) => sum + c.latencyMs, 0);
    return Math.round(total / list.length);
  });

  failedCount = computed(() => this.checks().filter((c) => c.status === 'failed').length);
  flakyCount = computed(() => this.checks().filter((c) => c.status === 'flaky').length);

  // Filtered list signal
  filteredChecks = computed(() => {
    const filter = this.activeFilter();
    const query = this.searchQuery().toLowerCase().trim();

    return this.checks().filter((item) => {
      const matchesStatus = filter === 'all' || item.status === filter;
      const matchesQuery =
        !query ||
        item.endpoint.toLowerCase().includes(query) ||
        item.service.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  selectCheck(check: HelloResponse) {
    this.selectedCheck.set(check);
  }

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
  }

  // Simulates replaying a failed/flaky API request and recovering it
  // replayCheck(check: ApiCheck) {
  //   this.replayingId.set(check.id);

  //   setTimeout(() => {
  //     this.checks.update((list) =>
  //       list.map((item) =>
  //         item.id === check.id
  //           ? {
  //               ...item,
  //               status: 'passed',
  //               statusCode: 200,
  //               latencyMs: Math.floor(Math.random() * 90) + 75,
  //               lastRun: 'Just now',
  //               aiSummary: 'Recovered on replay. Contract & latency now healthy.',
  //               actualJson: item.expectedJson,
  //             }
  //           : item
  //       )
  //     );

  //     const updated = this.checks().find((c) => c.id === check.id) || null;
  //     this.selectedCheck.set(updated);
  //     this.replayingId.set(null);
  //   }, 900);
  // }
}