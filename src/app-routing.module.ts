import { FahrzeugstatusRenderer } from './app/vsb-pages/platztool/fahrzeugstatus-renderer';
import { TranslateModule } from '@ngx-translate/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AgGridModule } from 'ag-grid-angular';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AlertModule } from './app/alert.module';
import { ChartModule } from 'angular2-chartjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatNativeDateModule } from '@angular/material/core';
import { WebcamModule } from 'ngx-webcam';
import { PipesModule } from './app/pipes/pipes.module';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MbscModule, MbscRangeModule, MbscCalendarModule, MbscDatetimeModule, MbscSelectModule } from '@mobiscroll/angular';
import { LagerabrufVerwaltungComponent } from './app/vsb-pages/lagerabrufe_verwalten/lagerabruf_verwalten.component';
import { DownloadDocumentButtonRendererComponent } from './app/vsb-pages/fahrzeugauskunft/download.document.button.renderer.component';
import { DownloadPictureButtonRendererComponent } from './app/vsb-pages/fahrzeugauskunft/download.picture.button.renderer.component';
import { Error404Component } from './app/vsb-pages/error-404/error-404.component';
import { RegisterComponent } from './app/vsb-pages/register/register.component';
import { LoginComponent } from './app/vsb-pages/login/login.component';
import { LayoutVorschauComponent } from './app/layouts/layout.vorschau.component';
import { AuswertungenKundenansicht } from './app/vsb-pages/auswertungen-kundenansicht/auswertungen-kundenansicht.component';
import { AuswertungenKonfiguratorComponent } from './app/vsb-pages/auswertungen-konfigurator/auswertung-konfigurator.component';
import { FahrzeugauskunftComponent } from './app/vsb-pages/fahrzeugauskunft/fahrzeugauskunft.component';
import { BeauftragungenComponent } from './app/vsb-pages/beauftragungen/beauftragungen.component';
import { FahrzeugverfolgungComponent } from './app/vsb-pages/fahrzeugverfolgung/fahrzeugverfolgung.component';
import { FileManager } from './app/vsb-pages/filemanager/filemanager.component';
import { ServiceAnforderungenComponent } from './app/vsb-pages/serviceanforderungen/serviceanforderungen.component';
import { VerwaltenPlaetzeComponent } from './app/vsb-pages/verwalten-plaetze/verwalten-plaetze.component';
import { LagerabrufComponent } from './app/vsb-pages/lagerabruf/lagerabruf.component';
import { AuftragsverwaltungComponent } from './app/vsb-pages/auftragsverwaltung/auftragsverwaltung.component';
import { UserManagementComponent } from './app/vsb-pages/usermanagement/usermanagement.component';
import { PermissionComponent } from './app/vsb-pages/permission/permission.component';
import { HomeComponent } from './app/vsb-pages/home/home.component';
import { LayoutComponent } from './app/layouts/layout.component';
import { AuthGuard } from './app/vsb-providers/authguard.service';
import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { PlatztoolComponent } from './app/vsb-pages/platztool/platztool.component';
import { NgxLoadingSpinnerModule } from '@k-adam/ngx-loading-spinner';
import { Stammdaten } from './app/vsb-pages/stammdaten/stammdaten';
import { VerwaltenPlaetzuordnungComponent } from './app/vsb-pages/verwalten-platzzuordnung/verwalten-platzzuordnung.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { AppHeader } from './app/layouts/app-header/app-header.component';


const routes: Routes = [
  { 'path': '', redirectTo: 'platztool', pathMatch: 'full' },
  {
    'path': '',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    'component': LayoutComponent,
    'children': [
      /*   {
             'path': 'index',
             component: HomeComponent
         }, */
      {
        'path': 'permission',
        component: PermissionComponent
      },
      {
        'path': 'usermanagement',
        component: UserManagementComponent
      },
      {
        'path': 'auftragsverwaltung',
        component: AuftragsverwaltungComponent
      },
      {
        'path': 'platztool',
        component: PlatztoolComponent
      },
      {
        'path': 'lagerabruf',
        component: LagerabrufComponent
      },
      {
        'path': 'verwalten_plaetze',
        component: VerwaltenPlaetzeComponent
      },
      {
        'path': 'verwalten_platzzuordnung',
        component: VerwaltenPlaetzuordnungComponent
      },
      {
        'path': 'serviceanforderungen',
        component: ServiceAnforderungenComponent
      },
      {
        'path': 'filemanager',
        component: FileManager
      },
      {
        'path': 'fahrzeugverfolgung',
        component: FahrzeugverfolgungComponent
      },
      {
        'path': 'beauftragungen',
        component: BeauftragungenComponent
      },
      {
        'path': 'fahrzeugauskunft',
        component: FahrzeugauskunftComponent
      },
      {
        'path': 'auswertungen-konfigurator',
        component: AuswertungenKonfiguratorComponent
      },
      {
        'path': 'auswertungen-kundenansicht',
        component: AuswertungenKundenansicht
      },
      {
        'path': 'stammdaten',
        component: Stammdaten
      }
    ]
  },
  {
    /* ANSICHT VORSCHAU */
    'path': '',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    'component': LayoutVorschauComponent,
    'children': [
      {
        'path': 'vorschau_fahrzeugverfolgung',
        component: FahrzeugverfolgungComponent
      },
      {
        'path': 'vorschau_fahrzeugauskunft',
        component: FahrzeugauskunftComponent
      },
      {
        'path': 'vorschau_auftragsverwaltung',
        component: AuftragsverwaltungComponent
      },
      {
        'path': 'vorschau_lagerabruf',
        component: LagerabrufComponent
      },
      {
        'path': 'vorschau_verwalten_plaetze',
        component: VerwaltenPlaetzeComponent
      },
      {
        'path': 'vorschau_beauftragungen',
        component: BeauftragungenComponent
      },
      {
        'path': 'vorschau_serviceanforderungen',
        component: ServiceAnforderungenComponent
      },
      {
        'path': 'vorschau_auswertungen-kundenansicht',
        component: AuswertungenKundenansicht
      },
      {
        'path': 'vorschau_platztool',
        component: PlatztoolComponent
      }

    ]
  },

  {
    'path': 'login',
    'component': LoginComponent
  },
  {
    'path': 'register',
    'component': RegisterComponent
  },
  {
    'path': 'error_404',
    'component': Error404Component
  },
  {
    'path': '**',
    'redirectTo': 'error_404',
    'pathMatch': 'full'
  },
];

@NgModule({
  declarations: [
    Error404Component,
    LoginComponent,
    RegisterComponent,
    PermissionComponent,
    UserManagementComponent,
    HomeComponent,
    AuftragsverwaltungComponent,
    AuswertungenKonfiguratorComponent,
    AuswertungenKundenansicht,
    Stammdaten,
    LagerabrufComponent,
    VerwaltenPlaetzeComponent,
    VerwaltenPlaetzuordnungComponent,
    ServiceAnforderungenComponent,
    FahrzeugverfolgungComponent,
    BeauftragungenComponent,
    FahrzeugauskunftComponent,
    DownloadPictureButtonRendererComponent,
    DownloadDocumentButtonRendererComponent,
    FileManager,
    PlatztoolComponent,
    LagerabrufVerwaltungComponent,
    FahrzeugstatusRenderer


  ],
  imports: [MbscModule, MbscRangeModule, DragDropModule, MbscCalendarModule, MbscDatetimeModule, MbscSelectModule, TranslateModule, NgxLoadingSpinnerModule.forRoot(), MatDatepickerModule, PipesModule, WebcamModule, MatNativeDateModule, MatFormFieldModule, NgxLoadingSpinnerModule.forRoot(), BrowserAnimationsModule, AgGridModule.withComponents([DownloadPictureButtonRendererComponent, DownloadDocumentButtonRendererComponent, FahrzeugstatusRenderer]), ChartModule, AlertModule, RouterModule.forRoot(routes), FormsModule, ReactiveFormsModule, CommonModule],


  exports: [
    RouterModule
  ]
})

export class AppRoutingModule { }
