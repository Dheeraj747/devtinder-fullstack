import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule ,HTTP_INTERCEPTORS} from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Layout
import { HeaderComponent } from './layout/header/header.component';

// Auth
import { LoginComponent }  from './auth/login/login.component';
import { SignUpComponent }  from './auth/sign-up/sign-up.component';

// Private
import { DashboardComponent }   from './private/dashboard/dashboard.component';
import { ProfileComponent }     from './private/profile/profile.component';
import { RequestsComponent }    from './private/requests/requests.component';
import { ConnectionsComponent } from './private/connections/connections.component';
import { ChatComponent } from './private/chat/chat.component';
import { AuthInterceptor } from './interceptors/auth.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    LoginComponent,
    SignUpComponent,
    DashboardComponent,
    ProfileComponent,
    RequestsComponent,
    ConnectionsComponent,
    ChatComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
  ],
   providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
