import {
  Component, OnInit, OnDestroy, Input,
  ViewChild, ElementRef, AfterViewChecked
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ApiService, Message, User } from '../../services/api.service';
import { SocketService, ChatMessage } from '../../services/socket.service';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.css'
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {

  @Input() connection!: User;
  @Input() currentUserId!: string;

  @ViewChild('messageList') messageList!: ElementRef;

  messages:     Message[] = [];
  newMessage    = '';
  loading       = true;
  sending       = false;
  private sub!: Subscription;
  private shouldScroll = false;

  // Track message IDs to prevent duplicates
  private messageIds = new Set<string>();

  constructor(
    private api:    ApiService,
    private socket: SocketService,
  ) {}

  ngOnInit(): void {
    // ── Load history from DB first ──────────────────────────────
    this.api.getChatHistory(this.connection._id!).subscribe({
      next: ({ messages }) => {
        this.messages = messages;
        // Seed the ID set so incoming socket messages don't duplicate history
        messages.forEach(m => this.messageIds.add(m._id));
        this.loading      = false;
        this.shouldScroll = true;
      },
      error: () => { this.loading = false; }
    });

    // ── Listen for real-time messages ───────────────────────────
    this.sub = this.socket.onMessage().subscribe((msg: ChatMessage) => {
      const myId      = this.currentUserId;
      const otherId   = this.connection._id!;

      // Only handle messages relevant to THIS conversation
      const isRelevant =
        (msg.senderId === otherId  && msg.receiverId === myId) ||
        (msg.senderId === myId     && msg.receiverId === otherId);

      if (!isRelevant) return;

      // Deduplicate using real _id from DB (not fake timestamp id)
      const id = msg._id.toString();
      if (this.messageIds.has(id)) return;

      this.messageIds.add(id);
      this.messages.push(msg as unknown as Message);
      this.shouldScroll = true;
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  send(): void {
    const text = this.newMessage.trim();
    if (!text || this.sending) return;

    this.sending    = true;
    this.newMessage = '';

    // Just emit to socket — the server saves to DB and echoes back to sender
    // The socket echo (receiveMessage event) will add it to the list
    // This way messages are always real DB records — no fake ids, no disappearing
    this.socket.sendMessage(this.connection._id!, text);

    // Re-enable send after brief delay
    setTimeout(() => (this.sending = false), 300);
  }

  onEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  isMine(msg: Message): boolean {
    return msg.senderId.toString() === this.currentUserId.toString();
  }

  formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private scrollToBottom(): void {
    try {
      const el = this.messageList.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch {}
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
