import { Component } from '@angular/core';
import { FeedComponent } from './features/feed/feed.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FeedComponent],
  template: `<app-feed />`,
  styles: []
})
export class AppComponent {}