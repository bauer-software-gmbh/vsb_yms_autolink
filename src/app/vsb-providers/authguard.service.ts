import { StorageService } from './storage.service';
import { Observable } from 'rxjs/Observable';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AlertService } from './alert.service';
import { DataService } from './data.service';
import { GlobalService } from './global.service';
import { AppHeader } from '../layouts/app-header/app-header.component';
import { TranslateService } from '@ngx-translate/core';
import { AppComponent } from '../app.component';


@Injectable()
export class AuthGuard implements CanActivate {
    appHeader = new AppHeader(null,null,null,null,null,null,null, null, null);
    constructor(private router: Router,
        private dataService: DataService,
        private translate: TranslateService,
        private appComponent : AppComponent,
        public globalService : GlobalService,
        public storageService : StorageService,
        private alertService: AlertService) { }


    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | boolean {
                 
        let obs = new Observable<boolean>((observer) => {

          let ok = this.appHeader.checkRoutingBerechtigung(this.globalService, state.url.replace("vorschau_", ""), this.globalService.REF01, this.globalService.MENU_ITEMS);

          if (!ok){
                   this.router.navigate(["/login"]);
                  observer.next(false);
                  observer.complete();
                 return ;
               }

            this.dataService.checkSessionValidity().subscribe((data) => {
                

            if (data != '') {
                    var jsonObject = JSON.parse(data);

                    if (jsonObject.hasOwnProperty('error_permission')) {
                        this.router.navigate(['/login']);
                        this.alertService.error(jsonObject.error_permission);
                        observer.next(false);
                        observer.complete();
                        return;
                    }

                     jsonObject = JSON.parse(this.globalService.decrypt(jsonObject.REF01));

                       if (jsonObject.REF != null)
                    {
                       this.globalService.REF01 = jsonObject;

                        this.translate.use(this.globalService.REF01.sprachcode);
                        this.appComponent.setBenutzerSprache();
                    }
                }

                observer.next(true);
                observer.complete();

            }, (err) => {

                 this.router.navigate(["/login"]);
               
                observer.next(false);
                observer.complete();
            })
        });
return obs;
    }



    canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | boolean {
      
        let obs = new Observable<boolean>((observer) => {
           let ok = this.appHeader.checkRoutingBerechtigung(this.globalService, state.url.replace("vorschau_", ""), this.globalService.REF01, this.globalService.MENU_ITEMS);
   
                 if (!ok){
                     this.alertService.error("Es besteht keine Verbindung zum Server (00005)");
                     this.router.navigate(["/login"]);
                    observer.next(false);
                    observer.complete();
     return ;
                 }


            this.dataService.checkSessionValidity().subscribe((data) => {
               
            if (data != '') {
                    var jsonObject = JSON.parse(data);

                  
                    if (jsonObject.hasOwnProperty('error_permission')) {
                        this.router.navigate(['/login']);
                        this.alertService.error(jsonObject.error_permission);
                        observer.next(false);
                        observer.complete();
                        return;
                    }

                    
                    jsonObject = JSON.parse(this.globalService.decrypt(jsonObject.REF01));

                    if (jsonObject.REF != null)
                 {
                    this.globalService.REF01 = jsonObject;

                     this.translate.use(this.globalService.REF01.sprachcode);
                     this.appComponent.setBenutzerSprache();
                 }

                }

                observer.next(true);
                observer.complete();

            }, (err) => {
                
                this.router.navigate(["/login"]);
                 this.alertService.error("Es besteht keine Verbindung zum Server");
               
                observer.next(false);
                observer.complete();
            })
        });
return obs;
}
}




