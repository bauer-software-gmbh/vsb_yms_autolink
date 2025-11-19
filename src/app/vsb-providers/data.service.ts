import { Router } from '@angular/router';
import { NgxLoadingSpinnerService } from '@k-adam/ngx-loading-spinner';
import { AlertService } from './alert.service';
import { IntervalObservable } from 'rxjs/observable/IntervalObservable';
import 'rxjs/add/operator/mergeMap';
import { Injectable } from '@angular/core';
import 'rxjs/add/operator/timeout'
import 'rxjs/add/operator/map';
import { AppSettings } from './app.settings';
import { StorageService } from './storage.service';
import { GlobalService } from './global.service';
import { HttpParams, HttpClient } from '@angular/common/http';

declare var auth_token:any;
@Injectable()
export class DataService {

  auth_token = null;

  constructor(private http: HttpClient,
    private appSettings: AppSettings,
    private storageService: StorageService,
    private alertService : AlertService,
    public spinnerService : NgxLoadingSpinnerService,
    public globalService: GlobalService,
    private router : Router) {
      this.globalService.schadensreportpath = this.appSettings.remoteUri + "/" + this.appSettings.tomcatName;
  }

  public login(username, password) {

    let params = new HttpParams();
    params = params.append('user', username);
    params = params.append('password', encodeURIComponent(this.globalService.encrypt(password)));
    params = params.append('c', 'undefined');
    console.log(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/auth.vsb8?");

    return this.http
      .post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/auth.vsb8?", params, { responseType: 'text' })
      .map((res) =>  {
        return res;
      })
  }



  public change_passwort_first_login(user, password, passwort_wdhl) {

    let params = new HttpParams();

    params = params.append('user', user);
    params = params.append('password', encodeURIComponent(this.globalService.encrypt(password)));
    params = params.append('password_wdhl',  encodeURIComponent(this.globalService.encrypt(passwort_wdhl)));
    params = params.append('c', 'undefined');
    console.log(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/auth.vsb8?");

    return this.http
      .post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/auth.vsb8?", params, { responseType: 'text' })
      .map((res) =>  {
        return res;
      })
  }



  public init(classname) {

    let params = new HttpParams();

    params = params.append('auth_token', this.storageService.getItem('yms_authtoken'));

    params = params.append('m', "init");
    params = params.append('c', "de.vsb." + this.appSettings.projectName + ".view." + classname);

    return this.http
      .post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/de/vsb/" + this.appSettings.projectName + "/view/" + classname + ".vsb8",  params,  { responseType: 'text' })
      .map(res => res)
  }



  public webserviceCall_deprecated(classname, methodname, params: HttpParams) {

    params = params.append('auth_token', this.storageService.getItem('yms_authtoken'));
    params = params.append('m', methodname);
    params = params.append('c', "de.vsb." + this.appSettings.projectName + ".view." + classname);
    console.log("Token  for data request (" + classname + " : " + methodname + " ): " + params.get("yms_authtoken"));
    //console.log("Params for data request (" + classname + " : " + methodname + " ): " + JSON.stringify(params.paramsMap));

    return this.http
      .post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/de/vsb/" + this.appSettings.projectName + "/view/" + classname + ".vsb8",  params,  { responseType: 'text' })
      .map(res => res)
  }


  public removeActiveSession() {

    let params = new HttpParams();
    var token = this.storageService.getItem('yms_authtoken');

    params = params.append('delete_token', token);
    params = params.append('c', 'undefined');
    return this.http
    .post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/auth.vsb8?", params, { responseType: 'text' })
    .map(res => res)
  }


  public call(classname, methodname, params: HttpParams) {


    this.alertService.clear();

    //alert(classname)
   
    params = params.append('auth_token', this.storageService.getItem('yms_authtoken'));
    params = params.append('m', methodname);
    params = params.append('c', "de.vsb." + this.appSettings.projectName + ".view." + classname );
  //  console.log("Token  for data request (" + classname + " : " + methodname + "): " + params.get("yms_authtoken"));
  //  console.log("Params for data request (" + classname + " : " + methodname + "): " + JSON.stringify(params.paramsMap));

   return this.http
      .post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/de/vsb/" + this.appSettings.projectName + "/view/" + classname + ".vsb8", params,  { responseType: 'text' })
      .map((res) =>  {

        try {

         this.spinnerService.hide();

        var jsonDataObject = JSON.parse(res);

        if (jsonDataObject.hasOwnProperty('error_permission'))
        {
          this.alertService.error(jsonDataObject.error_permission);
          this.router.navigate(['/login']);
          return null;

        } else if (jsonDataObject.hasOwnProperty('error'))
        {
          if (jsonDataObject.error != '')
          {
          this.alertService.addToast_Error("Error", jsonDataObject.error);
          return null;
          }

        }

        } catch (e)
        {
            console.log(e);
            return null;
        }

        if (res == '')
        {
          return null;
        }

        return jsonDataObject;

      }


      , (error) => {

        this.alertService.error("Es besteht keine Verbindung zum Server.");
        this.spinnerService.hide();
        return null;
      })

  }


  public call_mobil(classname, methodname, params: HttpParams) {
    this.alertService.clear();

    //alert(classname)
    params = params.append('auth_token', this.storageService.getItem('yms_authtoken'));
    params = params.append('m', methodname);
    params = params.append('c', "de.vsb." + this.appSettings.projectName + ".view." + classname );
  //  console.log("Token  for data request (" + classname + " : " + methodname + "): " + params.get("yms_authtoken"));
  //  console.log("Params for data request (" + classname + " : " + methodname + "): " + JSON.stringify(params.paramsMap));

   return this.http
      .post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/de/vsb/" + this.appSettings.projectName + "/view/" + classname + ".vsb9", params,  { responseType: 'text' })
      .map((res) =>  {

        try {

         this.spinnerService.hide();

        var jsonDataObject = JSON.parse(res);

        if (jsonDataObject.hasOwnProperty('error_permission'))
        {
          this.alertService.error(jsonDataObject.error_permission);
          this.router.navigate(['/login']);
          return null;

        } else if (jsonDataObject.hasOwnProperty('error'))
        {
          if (jsonDataObject.error != '')
          {
          this.alertService.addToast_Error("Error", jsonDataObject.error);
          return null;
          }

        }

        } catch (e)
        {
            console.log(e);
            return null;
        }

        if (res == '')
        {
          return null;
        }

        return jsonDataObject;

      }


      , (error) => {


        this.alertService.error("Es besteht keine Verbindung zum Server.");
        this.spinnerService.hide();
        return null;
      })

  }






  public call_test(classname, methodname, params: HttpParams) {

    //alert(classname)
    params = params.append('auth_token', this.storageService.getItem('yms_authtoken'));

   return this.http
      .post('http://192.168.2.103:8080/vsbsmart_file/elfinder-servlet/connector?id=2&benutzerAdministrator_id=2&sprache=2&emails_bekommen=true&modul=2&key=22',  params,  { responseType: 'text' })
      .map((res) =>  {


      }
      , (error) => {

        this.alertService.error("Es besteht keine Verbindung zum Server.");
        return null;
      })

  }


  public checkSessionValidity() {

    var params = new HttpParams();
    var classname = 'App_Berechtigung';
    var methodname = 'checkSessionValidity';

    params = params.append('auth_token', this.storageService.getItem('yms_authtoken'));


   // alert (this.globalService.REF01.system_ip)
    if (this.globalService.REF01.system_ip == ''){
      params = params.append("REF", "true");
    }

    params = params.append('m', methodname);
    params = params.append('c', "de.vsb." + this.appSettings.projectName + ".view." + classname );

  //  console.log("Token  for servlet request (" + classname + " : " + methodname + "): " + params.get("yms_authtoken"));
  //  console.log("Params for servlet request (" + classname + " : " + methodname + "): " + JSON.stringify(params.paramsMap));

   return this.http
      .post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/de/vsb/" + this.appSettings.projectName + "/view/" + classname + ".vsb8", params, { responseType: 'text' })
      .map(res => res);
  }




  public webserviceCall_intervall(classname, methodname, intervall, params: HttpParams) {
    return IntervalObservable.create(intervall)
      .flatMap(() => {
        return this.http.post(this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/de/vsb/" + this.appSettings.projectName + "/view/" + classname + ".vsb8",  params,  { responseType: 'text' })
          .map(res => res);
      });
  }

}








