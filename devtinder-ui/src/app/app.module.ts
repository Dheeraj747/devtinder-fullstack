import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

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
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
