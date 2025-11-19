import { User } from './user.model';
import { ScriptLoaderService } from './../../_services/script-loader.service';
import { HttpParams } from '@angular/common/http';
import { DataService } from './../../vsb-providers/data.service';
import { GlobalService } from './../../vsb-providers/global.service';
import { AlertService } from './../../vsb-providers/alert.service';

import { ActivatedRoute, Router } from '@angular/router';
import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
import { FormBuilder, Validators, FormControl } from '@angular/forms';
import { AnimationStyleNormalizer } from '@angular/animations/browser/src/dsl/style_normalization/animation_style_normalizer';

declare var $: any;


@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
})
export class RegisterComponent implements OnInit {

  modelMandant : any;
  modelFirma : any;

  modelUserTags: Array<User> = [];
  modelWebkunde : any;
  modelSprache : any;
  modelName : any;
  modelLoginID : any;
  modelRole : any;

  roles = ['Benutzer', 'Operator', 'Admin'];
  sprachen = ['Deutsch', 'Englisch', 'Spanisch'];
  webkunden = ['Avag GmbH', 'Händler XY', 'Händler ABC'];


  constructor(private route: ActivatedRoute,
    private router: Router,
    private spinnerService: NgxLoadingSpinnerService ,
    private dataService : DataService, 
    private formBuilder: FormBuilder,
    private alertService : AlertService,
    public globalService : GlobalService,
    private _script: ScriptLoaderService
  ) {

   
   }

   ngAfterViewInit() {
    this._script.load('./assets/js/scripts/typehead-demo.js');
  }
 
  addUser(){ 
    if (this.modelLoginID != null && this.modelName != null)
    {
      let user = new User();
      user.name = this.modelName;
      user.loginid = this.modelLoginID;
      user.role = this.modelRole;
      user.display = this.modelName + " / " + this.modelLoginID + " [" + this.modelRole + "]";
      this.modelUserTags.push(user);

      this.modelName = null;
      this.modelLoginID = null;
      this.modelRole = this.roles[0];
    }

  }


  ngOnInit() {
    $('body').addClass('empty-layout');

    this.modelMandant = "00001";
    this.modelFirma = "001";
    this.modelSprache = this.sprachen[0];
    this.modelWebkunde = this.webkunden[0]; 
    this.modelRole = this.roles[0];
    
  

  // this.abce = ['Pizza', 'Pasta', 'Parmesan'];

  } 

  ngOnDestroy() {
    $('body').removeClass('empty-layout');
  }

}
