import { TranslateService } from '@ngx-translate/core';
import { AlertService } from '../../vsb-providers/alert.service';
import { User } from '../register/user.model';
import { HttpParams } from '@angular/common/http';
import { DataService } from '../../vsb-providers/data.service';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit } from '@angular/core';
import { isNullOrUndefined } from 'util';
import { GlobalService } from '../../vsb-providers/global.service';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';

declare var $:any;
let newValueCustomer: any;
let dataService: DataService;


@Component({
  selector: 'app-usermanagement',
  templateUrl: './usermanagement.component.html',
})
export class UserManagementComponent implements OnInit
{
  delete_enable = true;
  customer_list:any[];
  group_list:any[];
  selectCustomer :any;
  modelMandant = "00001";
  modelFirma = "001";
  rowNodeId;
  id = 0;

  modelUserTags: Array<User> = [];
  modelCustomer : any;
  modelSprache : any;
  getRowNodeId : any;
  modelEmail : any;
  modelName : any;
  modelLoginID : any;
  modelRole : any;
  modelAdminRole: any;
  modelGroup: any;
  nodeValue : any;
  uniqueLogin = true;
  isEmailAddress = true;

  newGroupName: any;
  newCustomerName = "";
  storedNewValue : any;
  storedNewName = "";
  storedNewMail = "";
  


  currentUser = 0;

  roles = ['Admin', 'Operator', 'Benutzer'];
  sprachen = [this.translate.instant('DEUTSCH'), this.translate.instant('ENGLISCH')];

  private gridApi;
  private grid2Api;
  gridColumnApi;
  grid2ColumnApi;
  rowClassRules;
  rowClassRules2;
  columnDefs;
  columnDefs2;
  rowData: any;
  rowData2: any[];
  emptyNodeData = [{"knotenname":[ this.translate.instant('KEIN_KUNDE_GEWAEHLT')], "knotentyp":""}];
  disableNewGroup = true;
  disableNewAdmin = true;
  disableCustomerSelect = false;
  showGroupList = false;
  isDeleteButtonOn = false;
  groupDefaultExpanded;
  getTreePath;
  getDataPath;
  autoGroupColumnDef;
  autoGroupColumnDef2;
  contextMenuItems;
  contextMenuItems2;
  rowSelection;
  rowSelection2;

  constructor(public spinnerService : NgxLoadingSpinnerService , public globalService : GlobalService, private translate : TranslateService, private _script: ScriptLoaderService, private _dataservice: DataService, private alertService : AlertService)
  {

    this.getRowNodeId = function(data) {
      console.log("ID: " + JSON.stringify(data));
     // return this.id++;
    return JSON.stringify(data);
    };


    // Beispiel translate
    // this.translate.instant('KONSTANTEN_NAMEN');

    this.columnDefs = [
      {
        headerName: "Name",
        field: "name",
        editable: true,
        minWidth: 235,
        cellEditor: 'agTextCellEditor',
        cellEditorParams:
        {
          maxLength: '235',
          cols: '35',
          rows: '1',
          style: 'margin-left: 25px'
        }
      },
      {
        headerName: this.translate.instant('EMAILADRESSE'),
        field: "email",
        valueFormatter: this.emailFormatter.bind(this),
        editable: true,
        minWidth: 215,
        cellEditor: 'agTextCellEditor',
        cellEditorParams:
        {
          maxLength: '215',
          cols: '35',
          rows: '1',
          style: 'margin-left: 25px'
        }
      },
      {
        headerName: this.translate.instant('LAST_LOGIN'),
        field: "lastlogin",
        editable: false
      }
    ];

    this.autoGroupColumnDef = {
      headerName: this.translate.instant('WEBKUNDE'),
      minWidth: 280,
      cellStyle : {
        'font-weight': '700'
      },
      cellRendererParams: {
        checkbox: true,
        suppressCount: true
      },
     /* editable: true,
      cellEditor: 'agTextCellEditor',
      cellEditorParams: {
        maxLength: '250',
        cols: '45',
        rows: '1',
        style: 'margin-left: 25px'
      }
      */
    };

    this.columnDefs2 =
    [{
      headerName: "Login-ID",
      field: "loginid",
      minWidth: 250,
      cellStyle : {
        'font-weight': '700'
      },
      cellRendererParams: {
        suppressCount: true
      },
      cellEditor: 'agTextCellEditor',
      cellEditorParams: {
        maxLength: '250',
        cols: '45',
        rows: '1',
        style: 'margin-left: 25px'
      }
      },   {
        headerName: "Name",
        field: "name",
        minWidth: 235,
        cellEditor: 'agTextCellEditor',
        cellEditorParams:
        {
          maxLength: '235',
          cols: '35',
          rows: '1',
          style: 'margin-left: 25px'
        }
      },
      {
        headerName: this.translate.instant('EMAILADRESSE'),
        field: "email",
        valueFormatter: this.emailFormatter.bind(this),
        minWidth: 215,
        cellEditor: 'agTextCellEditor',
        cellEditorParams:
        {
          maxLength: '215',
          cols: '35',
          rows: '1',
          style: 'margin-left: 25px'
        }
      },
      {
        headerName: "Level",
        field: "level",
        editable: false,
        cellClass: function(params) {

          if (params.value == 'Admin')
          {
            return 'admin-user';
          }

          if (params.value == 'Operator')
          {
            return 'operator-user';
          }
      }
      }
    ];

    dataService = this._dataservice;

    this.groupDefaultExpanded = -1;

    this.getTreePath = function(data)
    {
      return data.knotenname;
    };

    this.getDataPath = function(data)
    {
      return data.adminname;
    };

    this.autoGroupColumnDef.valueSetter = (params) =>
    {
      params.node.expanded  = true;
      return this.nameValueSetter(params);
    }

    this.contextMenuItems = (params) =>
    {
      return this.getContextMenuItems(params);
    };

    this.contextMenuItems2 = (params) =>
    {
      return this.getContextMenuItems2(params);
    };

    this.rowClassRules = {
      "active-user": function(params)
      {
        if (params.node.data.knotentyp != 'Benutzer' )
          return false;
        if (!params.node.data.loesch)
          return true;
      },
      "inactive-user": function(params)
      {
        if (params.node.data.knotentyp != 'Benutzer' )
          return false;
        if (params.node.data.loesch)
          return true;
      },
      "user-group": function(params)
      {
        if (params.node.data.knotentyp == 'Benutzergruppe' )
          return true;
        return false;
      },
      "customer-group": function(params)
      {
        if (params.node.data.knotentyp == 'Kundengruppe' )
          return true;
        return false;
      }
    }
    this.rowClassRules2 = {
      "inactive-user": function(params)
      {
        if (params.node.data.loesch)
          return true;
      },
    }
    this.rowSelection = "multiple";
    this.rowSelection2 = "multiple";
    newValueCustomer='';
  };

  addUser()
  {
    if (this.modelLoginID != null && this.modelName != null)
    {
      let user = new User();
      user.name = this.modelName;
      user.loginid = this.modelLoginID;
      user.role = this.roles[2];
      user.display = this.modelName + " / " + this.modelLoginID;
      user.sprache = this.modelSprache;
      user.email = this.modelEmail;
      user.mandant = (this.modelGroup == null) ? "Undefined Group" : this.modelGroup.name;
      this.modelUserTags.push(user);
      this.modelName = null;
      this.modelLoginID = null;
      this.modelRole = this.roles[2];
      this.modelSprache = "DE";
      this.modelEmail = null;
      this.modelGroup = null;
      this.uniqueLogin = false;
    }
  }

  closeDialog(event)
  {
    var tmp = event.target.parentNode.parentNode.id;
    $("#" + tmp).collapse('hide');

    this.clearBenutzerInput();

  }

  resetDeleteButton()
  {
    if (this.isDeleteButtonOn)
    {
      this.isDeleteButtonOn = false;
      this.delete_enable = false;
      $('.dropdown-toggle').dropdown('toggle');
    }

  }

  
  ngOnInit()
  {
    this.getAllCustomers();
    this.getAllAdmins();
    this.modelSprache = "DE";
    if ( ! isNullOrUndefined(this.customer_list))
      this.modelCustomer = this.customer_list[0].name;
    this.getUsersForCustomer(this.modelCustomer);
    this.modelAdminRole = this.roles[1];
  }

  ngAfterViewInit(): void
  {
//    this._script.load('./assets/js/scripts/form-plugins.js');
    this.getAllCustomers();
  }

  getUsersForCustomer(customer)
  {

    this.id = 0;

    if (isNullOrUndefined(this.customer_list))
    {
      this.getAllCustomers();
    }
    if (isNullOrUndefined(customer) || customer == '')
    {
      this.rowData = this.emptyNodeData;
      this.showGroupList = false;
      this.disableNewGroup = true;
      return;
    }
    this.showGroupList = true;
    this.disableNewGroup = false;
    let params = new HttpParams();
    params = params.append("customer",customer);
    dataService.call('BenutzerverwaltungView', 'getTreeDataUsers01', params).subscribe((data) =>
    {
      if (data != null)
      {

console.log(JSON.stringify(data));
        this.rowData = data;

      //  this.rowData = [ { 'loesch':false, 'loginid':'TEST01', 'knotenname':[ 'Webkunde B', '# Keine Gruppe', 'TEST01' ], 'lastlogin':' ------ ', 'name':'Testi Testo', 'knotentyp':'Benutzer', 'email':'defaultUser@vsb-soft.de' }, { 'knotenname':[ 'Webkunde B' ], 'knotentyp':'Kundengruppe' }, { 'knotenname':[ 'Webkunde B', '# Keine Gruppe' ], 'knotentyp':'Benutzergruppe' }, { 'loesch':false, 'loginid':'NEUUS1', 'knotenname':[ 'Webkunde B', '# Keine Gruppe', 'NEUUS1' ], 'lastlogin':' ------ ', 'name':'Luca Schild', 'knotentyp':'Benutzer', 'email':'test@abc.de' }, { 'knotenname':[ 'Webkunde B', 'Gruppe 1B' ], 'knotentyp':'Benutzergruppe' }, { 'knotenname':[ 'Webkunde B', 'Gruppe 2B' ], 'knotentyp':'Benutzergruppe' } ];
      }
    })
    this.getGroupsForCustomer(customer)
  }

  getAllAdmins()
  {
    let params = new HttpParams();
    params = params.append("customer", "");
    dataService.call('BenutzerverwaltungView', 'getAllAdmins01', params).subscribe((data) =>
    {
      if (data != null)
      {
        this.rowData2 = data;

        setTimeout(() => {
        this.grid2Api.sizeColumnsToFit();
        }, 350);
      }
    })
  }

  getGroupsForCustomer(customer)
  {
    this.group_list = new Array();
    let params = new HttpParams();
    params = params.append("customer",customer);
    dataService.call('BenutzerverwaltungView', 'getGroupsForCustomer01', params).subscribe((data) =>
    {
      if (data != null)
      {
        this.group_list = data;

        if (this.group_list.length == 0)
        {
          return;
        }

        if (this.group_list[0].name != '')
          this.showGroupList = true;
        else
          this.showGroupList = false;
      }
    })
  }

  getAllCustomers()
  {
    let params = new HttpParams();
    params = params.append("mandant", this.modelMandant);
    dataService.call('BenutzerverwaltungView', 'getAllCustomers01', params).subscribe((data) =>
    {
      if (data != null)
      {
        setTimeout(()=>
        {
          $('.selectpicker').selectpicker('refresh');
        }, 1000);
        this.customer_list = data;
        if (isNullOrUndefined(this.selectCustomer))
          this.disableNewGroup = true;
        else
          this.disableNewGroup = false;
      }
    })
  }


  emailFormatter(params) {
 
if (params.value == undefined)
{
  return;
}

if (params.value == 'defaultUser@vsb-soft.de')
{
  return "";
}
 }




  onFilterTextBoxChanged()
  {
    var tmpObject = <HTMLInputElement> document.getElementById("filter-text-box");
    var tmpObject2 = <HTMLInputElement> document.getElementById("filter-text-box-2");
    this.gridApi.setQuickFilter(tmpObject.value);
    this.grid2Api.setQuickFilter(tmpObject2.value);
  }

  onGridReady(params)
  {
    this.gridApi = params.api;
    this.gridColumnApi = params.columnApi;
    params.api.sizeColumnsToFit();
  }

  onGrid2Ready(params)
  {
    this.grid2Api = params.api;
    this.grid2ColumnApi = params.columnApi;
    params.api.sizeColumnsToFit();
  }

  onCellValueChanged(params)
  {

    this.storedNewName = "";
    this.storedNewMail = "";

     var oldValue = params.oldValue;
    var newValue = params.newValue;
    
    if (params.colDef.field == 'email')
    {
     this.storedNewMail = params.newValue;

     if (this.storedNewMail == null || this.storedNewMail.trim() == '')
     {
      this.storedNewMail = "defaultUser@vsb-soft.de";
     }
    }

    if (params.colDef.field == 'name')
    {
      this.storedNewName = params.newValue;
    }


    this.replaceNodeName(this.gridApi, params);
    var newList = new Array();
    this.customer_list.forEach(function (item)
    {
      if (item.name === oldValue)
      {
        item.name = newValueCustomer;
      }
      newList.push(item);
    });
    this.customer_list = newList;
    setTimeout(()=>
    {
      $('.selectpicker').selectpicker('refresh');
    }, 1000);
  }

  onCellValueChanged2(params)
  {
    this.replaceNodeName(this.grid2Api, params);
  }

  getGridApi()
  {
    return this.getGridApi;
  }

  getGrid2Api()
  {
    return this.getGrid2Api;
  }

  customerChanged(event)
  {
    this.getUsersForCustomer(this.selectCustomer);
    this.getGroupsForCustomer(this.selectCustomer);
  }

  showSelectedGroup(event)
  {
    //alert('Select group clicked... Event:"' + event.value + '"' );
  }

  toggleDeleteButton(event)
  {
    this.delete_enable = false;
    this.isDeleteButtonOn = !this.isDeleteButtonOn;
    if (this.isDeleteButtonOn)
      this.delete_enable = true;
  }

  newGroupClicked(event)
  {
    //alert('Create new group clicked... Event:"' + event.value + '"' );
  }

  deleteGroup(event)
  {



    var groupToDelete = event.currentTarget.parentNode.parentNode.parentNode.children[0].text;
    if (groupToDelete == undefined)
    {
      var tmpSelectedRows = this.gridApi.getSelectedRows();
      if (tmpSelectedRows == undefined)
        return;
      var tmpSelectedGroup = tmpSelectedRows[0].knotenname[1];
      if (tmpSelectedGroup == undefined)
        return;
      groupToDelete = tmpSelectedGroup;
    }
    else
      this.toggleDeleteButton(event);




  //  if (confirm("Wollen Sie die Gruppe '" + groupToDelete + "' wirklich löschen?"))
  if (confirm(  this.translate.instant("WOLLEN_SIE_DIE_GRUPPE_WIRKLICH_LOESCHEN", {gruppe: groupToDelete})))

    {
      console.info('Delete selected group clicked... Group:"' + groupToDelete + '"');
      let params = new HttpParams();
      params = params.append("groupNameToDelete", groupToDelete);
      params = params.append("customer", this.selectCustomer);

      this.spinnerService.show();

      dataService.call('BenutzerverwaltungView', 'deleteGroup01', params).subscribe((result) =>
      {


        this.spinnerService.hide();

        console.info('Deleted group:"' + groupToDelete + '"');
        if (result != null)
        {
          console.info('returned: ' + JSON.stringify(result));
        }
          this.customerChanged(null);
      });
    }
  }

  deleteUser(params)
  {
    var rowsToDelete = this.gridApi.getSelectedRows();
    if (rowsToDelete.length == 0)
    {
      return;
    }
    rowsToDelete.forEach(deleteRow =>
    {
      var nameToDelete = deleteRow.knotenname[2];
      var loginID = deleteRow.loginid;
      if (nameToDelete === undefined || nameToDelete === '')
        return;
      //if (confirm("Wollen Sie den Benutzer '" + nameToDelete + "' wirklich löschen?"))
      if (confirm(  this.translate.instant("WOLLEN_SIE_DEN_BENUTZER_WIRKLICH_LOESCHEN", {benutzer: nameToDelete})))
      {
        console.info('Delete selected user clicked... User:"' + nameToDelete + '"');
        if (loginID === undefined)
          loginID = '';
        let params = new HttpParams();
        params = params.append("userNameToDelete", nameToDelete);
        params = params.append("loginid", loginID);
        params = params.append("customer", this.selectCustomer);

        dataService.call('BenutzerverwaltungView', 'deleteUser01', params).subscribe((result) =>
        {
          console.info('Deleted user:"' + nameToDelete + '"');
          if (result != null)
          {
            console.info('returned: ' + JSON.stringify(result));
          }
        });
      }
      setTimeout(()=>
      {
        this.customerChanged(null);
      }, 1000);
    });
  }

  deleteAdmin(params)
  {
    var rowsToDelete = this.grid2Api.getSelectedRows();
    if (rowsToDelete.length == 0)
    {
      return;
    }

    rowsToDelete.forEach(deleteRow =>
    {
      var nameToDelete = deleteRow.name;
      var loginID = deleteRow.loginid;
      var level = deleteRow.level;
      var email = deleteRow.email;
      if (nameToDelete === undefined || nameToDelete === '')
        return;
      //if (confirm("Wollen Sie den " + level + " '" + nameToDelete + "' wirklich löschen?"))
      if (confirm(this.translate.instant("WOLLEN_SIE_DEN_ADMIN_WIRKLICH_LOESCHEN", {level: level, admin: nameToDelete})))
      {
        console.info('Delete selected ' + level + ' clicked... Name:"' + nameToDelete + '"');
        if (loginID === undefined)
          loginID = '';
        let params = new HttpParams();
        params = params.append("adminname", nameToDelete);
        params = params.append("adminloginid", loginID);
        params = params.append("adminemail", email);
        params = params.append("adminrole", level);

        dataService.call('BenutzerverwaltungView', 'deleteAdmin01', params).subscribe((result) =>
        {
          console.info('Deleted ' + level + ':"' + nameToDelete + '"');
          if (result != null)
          {
            console.info('returned: ' + JSON.stringify(result));
          }
        });
      }
      setTimeout(()=>
      {
        this.getAllAdmins();
      }, 1000);
    });
  }

  deleteCustomer(params)
  {
    var rowToDelete = this.gridApi.getSelectedRows();
    if (rowToDelete.length == 0 || rowToDelete.length > 1)
    {
      return;
    }
    var nodeNames = rowToDelete[0].knotenname;
    var nameToDelete = nodeNames[0];
    if (nameToDelete === undefined || nameToDelete === '')
      return;
    //if (confirm("Wollen Sie den Webkunden '" + nameToDelete + "' wirklich löschen?"))
    if (confirm(this.translate.instant("WOLLEN_SIE_DEN_KUNDEN_WIRKLICH_LOESCHEN", {kunde: nameToDelete})))
    {

    this.spinnerService.show();

      console.info('Deleting selected customer clicked... Customer:"' + nameToDelete + '"');
      let params = new HttpParams();
      params = params.append("customerNameToDelete", nameToDelete);
      params = params.append("customer", this.selectCustomer);

      dataService.call('BenutzerverwaltungView', 'deleteCustomer01', params).subscribe((result) =>
      {
        console.info('Deleted customer:"' + nameToDelete + '"');
        if (result != null)
        {
          console.info('returned: ' + JSON.stringify(result));
        }
        setTimeout(()=>
        {
          this.resetCustomerSelect();
        }, 1000);


        this.getAllCustomers();

        setTimeout(() => {
          $(".selectpicker").selectpicker('refresh');
        }, 200);
      
      });

    }
  }

  writeNewAdmin()
  {
    let params = new HttpParams();
    params = params.append("adminloginid", this.modelLoginID);
    params = params.append("adminname", this.modelName);
    params = params.append("adminsprache", this.modelSprache);
    params = params.append("adminemail", this.modelEmail);
    params = params.append("adminrole", "1");
    dataService.call('BenutzerverwaltungView', 'addNewAdmin01', params).subscribe((result) =>
    {
      console.info('Writing new admin:"' + this.modelName + '"');
      if (result != null)
      {
        console.info('returned: ' + JSON.stringify(result));
      }
      this.modelName = null;
      this.modelLoginID = null;
      this.modelAdminRole = this.roles[1];
      this.modelSprache = "DE";
      this.modelEmail = null;
      this.modelGroup = null;
      this.uniqueLogin = false;
      this.closeDialog(null);
    });

    setTimeout(()=>
    {
      this.getAllAdmins();
      $('#collapseNewAdmin').collapse('hide');
    }, 1000);
  }

  writeNewCustomer(event)
  {
    this.spinnerService.show();

    //alert('Write customer ' + this.newCustomerName + ' clicked... ' );
    let params = new HttpParams();
    params = params.append("newCustomerName", this.newCustomerName);
    dataService.call('BenutzerverwaltungView', 'addNewCustomer01', params).subscribe((result) =>
    {

      console.info('Writing new customer:"' + this.newCustomerName + '"');
      if (result != null)
      {
        this.alertService.addToast_Success(this.translate.instant('WEBKUNDE_HINZUGEFUEGT'), this.translate.instant("WEBKUNDE_XX_WURDE_ANGELEGT", {webkunde: this.newCustomerName}));
     
        console.info('returned: ' + JSON.stringify(result));
      }
      
      this.newCustomerName = '';

      this.getAllCustomers();
      this.customerChanged(this.selectCustomer);
    });
  }

  writeNewGroup(event)
  {

    this.spinnerService.show();

    //alert('Write new group ' + this.newGroupName + ' clicked... ' );
    let params = new HttpParams();
    params = params.append("newGroupName", this.newGroupName);
    params = params.append("customer", this.selectCustomer);

    dataService.call('BenutzerverwaltungView', 'addNewGroup01', params).subscribe((result) =>
    {

      this.spinnerService.hide();

      console.info('Writing new group:"' + this.newGroupName + '"');
      if (result != null)
      {
        console.info('returned: ' + JSON.stringify(result));
      }

       $('#collapseNewGroup').collapse('hide');
       this.customerChanged(null);

    });



    this.newGroupName = '';
  }

  writeNewUsers(event)
  {
    this.sendRequestNewUser(this.modelUserTags[this.currentUser]);
  }

  adminTabClicked(event)
  {
    this.delete_enable = false;
    this.isDeleteButtonOn = false;
    this.resetDeleteButton();
    $('#collapseNewGroup').collapse('hide');
    $('#collapseNewUser').collapse('hide');
    this.getAllAdmins();
    this.resetCustomerSelect();
    this.disableCustomerSelect = true;
    this.disableNewAdmin = false;
    this.modelAdminRole=this.roles[1];
  }

  userTabClicked(event)
  {
    this.getAllCustomers();
    this.disableCustomerSelect = false;
    this.resetCustomerSelect();
    this.disableNewAdmin = true;
    $('#collapseNewAdmin').collapse('hide');
  }

  resetCustomerSelect()
  {
    this.selectCustomer = undefined;
    this.getAllCustomers();
    this.customerChanged(null);
  }

  sendRequestNewUser(user)
  {

    this.spinnerService.show();
    let params = new HttpParams();
    var tmpName = user.name;
    var tmpLoginId = user.loginid;
    //var tmpRole = element.role;
    var tmpEmail = user.email;
    var tmpSprache =  user.sprache;
    var tmpGroup = user.mandant;
    params = params.append("userid", tmpLoginId);
    params = params.append("username", tmpName);
    params = params.append("userrole", this.roles[2]);
    params = params.append("usermandant", this.modelMandant);
    params = params.append("userfirma", this.modelFirma);
    params = params.append("useremail", tmpEmail);
    params = params.append("usersprache", tmpSprache);
    params = params.append("usergroup", tmpGroup);
    params = params.append("customer", this.selectCustomer);

    dataService.call('BenutzerverwaltungView', 'addNewUser01', params).subscribe((result) =>
    {

      this.spinnerService.hide();

      console.info('Writing new user:"' + tmpName + '"');
      if (result != null)
      {
        console.info('returned: ' + JSON.stringify(result));
        this.currentUser++;
      }
      if (this.modelUserTags.length > this.currentUser)
        this.sendRequestNewUser(this.modelUserTags[this.currentUser])
      else
      {
        this.currentUser = 0;
        setTimeout(()=>
        {
          $("#collapseNewUser").collapse('hide');
          this.customerChanged(null);
        }, 1000);
        this.modelUserTags = new Array<User>();
      }
    });
  }

  checkLoginID()
  {
    if (this.modelLoginID.substring(0,3) == "grp" || this.modelLoginID.substring(0,3) == "wkn")
    {
      this.uniqueLogin = false;
      return;
    }
    let params = new HttpParams();

    if (this.modelLoginID.trim().length == 0)
    {
      return;
    }

    params = params.append('loginid', this.modelLoginID);
    dataService.call('BenutzerverwaltungView', 'isLoginUnique01', params).subscribe((result) =>
    {
      if (result != null)
      {
        console.info('returned: ' + result);
        if (result.answer != undefined  && result.answer === 'unique...')
          this.uniqueLogin = true;
        else
          this.uniqueLogin = false;
      }
    });
    setTimeout(()=>
    {
      //this.customerChanged(null);
    }, 1000);
  }

  checkEmailAdress()
  {

  }

  checkUserName()
  {

  }

  storeJSONData(idNr, dataToStore, action)
  {
    let params = new HttpParams();
    if (dataToStore)

    console.log("Speichern an DB");
    console.log(JSON.stringify(dataToStore));

      dataToStore = JSON.stringify(dataToStore);
    if (action === undefined)
      action = "";
    params = params.append("treedata", dataToStore);
    params = params.append("action", action);
    //params = params.append("nodeType", type);
    dataService.call('BenutzerverwaltungView', 'setTreeDataUsers' + idNr, params).subscribe((result) =>
    {
      if (result != null)
      {
        console.info('returned: ' + JSON.stringify(result));
      }
    })
  }

  nameValueSetter(params)
  {
    this.storedNewValue = "";
    if (params.oldValue != params.newValue)
    {
      this.storedNewValue = params.newValue
      return true;
    }
    else
    {
      return false;
    }
  }

  replaceNodeName(gridApi, params)
  {
    var oldValue = params.oldValue;
    var newValue = this.storedNewValue;
    var changedNodes = [];
    /* if (newValue === undefined || newValue === "")
    {
      newValue = params.newValue;
      if (newValue === undefined || newValue === "")
        return;
    } */
    var rowsToUpdate = gridApi.getSelectedRows();
    rowsToUpdate.forEach(data =>
    {
      var email = data.email;
      if (email === undefined)
        email = "";
      var type = data.knotentyp;
      if (type === undefined)
        type = this.roles[2];
      var loginid = data.loginid;
      if (loginid === undefined)
        loginid = "";
      var names = data.knotenname;
      var customer = "";
      if (names != undefined)
        customer = data.knotenname[0];
      if (customer === undefined)
        customer = "";
      changedNodes.push(data);

      let params = new HttpParams();

      params = params.append("oldvalue", oldValue);
      params = params.append("newvalue", newValue);
     
      params = params.append("newName", this.storedNewName);
      params = params.append("newEmail", this.storedNewMail);
     
     
      params = params.append("type", type);
      params = params.append("email", email);
      params = params.append("loginid", loginid);
      params = params.append("webkndname", customer);

      dataService.call('BenutzerverwaltungView', 'renameNodeNameOrEmail01', params).subscribe((result) =>
      {
        if (result != null)
        {
          console.info('returned: ' + JSON.stringify(result));
          var flag = { force: true };
          gridApi.refreshCells(flag);
          this.customerChanged(null);
          if (type === "Kundengruppe")
            this.getAllCustomers();
          $('.selectpicker').selectpicker('refresh');
          this.storedNewValue = "";
        }
      })

    });
  //  gridApi.updateRowData({ update: changedNodes });
    gridApi.redrawRows();
  }

  gruppenBerechtigungErben(von_benutzer, selectedNode)
  {
    var selectedGridApi = selectedNode.gridApi;
    if (!selectedNode)
    {
      console.warn("No nodes selected!");
      return;
    }

    setTimeout(()=>{
      this.storeInJson(selectedGridApi, "inheritGroup");
    }, 150);

  }





  moveSelectedNodeToTarget(targetRowName, selectedNode)
  {
    var selectedGridApi = selectedNode.gridApi;
    if (!selectedNode)
    {
      console.warn("No nodes selected!");
      return;
    }
    var rowsToUpdate = selectedGridApi.getSelectedRows();
    var nodesToUpdate = this.gridApi.getSelectedNodes()[0];
    
    rowsToUpdate.forEach(selectedRow =>
    {
      if (selectedRow.knotenname.length == 3)
        selectedRow.knotenname[1] = targetRowName;
    });

  //  selectedGridApi.updateRowData({ update: rowsToUpdate });

    setTimeout(()=>{
      this.storeInJson(selectedGridApi, "moveNode");
    }, 150);

    setTimeout(()=>{
      this.customerChanged(null);
    }, 1000);
  }

  getRowsToUpdate(node, targetKey)
  {
    var res = new Array();
    var nameArray = node.data.knotenname;
    var parent = node.parent.key;
    for(var i=0;i<nameArray.length; i++)
    {
      if (nameArray[i] === parent)
        nameArray[i] = targetKey;
    }
    if (node.data)
    {
      node.data.knotenname = nameArray;
    }
    for (var i=0; i < node.childrenAfterGroup[i]; i++ )
    {
      var updatedChildRowData = this.getRowsToUpdate(node.childrenAfterGroup, targetKey);
      res.push(updatedChildRowData);
    }
    if (node.data)
      res.push(node.data)
    return res;
  }

  getContextMenuItems(params)
  {
    var result: any;
    if (params.node)
    {
      if (this.gridApi.getSelectedRows().length == 0)
      {
        if (!params.node.isSelected())
          params.node.setSelected(true, true);
      }
      if (params.node.data.knotentyp == 'Benutzer')
      {
        result = this.getBenutzerMenu(params);
      }
      else if (params.node.data.knotentyp == 'Benutzergruppe')
      {
        if (!params.value.startsWith('#'))
          result = this.getGruppenMenu(params);
        else
          result ='';
      }
      else if (params.node.data.knotentyp == 'Kundengruppe')
      {
        result = this.getKundenMenu(params);
      }
    }
    return result;
  }

  getContextMenuItems2(params)
  {
    var result: any;
    if (params.node)
    {
      if (this.grid2Api.getSelectedRows().length == 0)
      {
        if (!params.node.isSelected())
          params.node.setSelected(true, true);
      }
      result = this.getAdminMenu(params);
    }
    return result;
  }


  getBenutzerMenu(params)
  {
    var parentNode = params.node.parent;
    var grandParentNode = parentNode.parent;
    var parentSiblings = grandParentNode.childrenAfterFilter;
    var tmpSubmenu = Array();
    //var tmpNodeName = params.node.key;
    if (parentSiblings != null && parentSiblings != undefined)
    {
      parentSiblings.forEach(element => {
        //if (element.key != parentNode.key)
        //{
          var tmpElement =
          {
            name: element.key,
            action: () =>
            {

           //   alert("Verschieben nach '" + element.key + "' gewählt");
              this.moveSelectedNodeToTarget(element.key, params.node);
            },
            icon: '<i class="la la-users mr-3 font-18" style ="margin-left: 12px"></i>'
          };
          if (tmpElement != null)
            tmpSubmenu.push(tmpElement);
        //}
      });
    }
    var result = [
      {
        name: this.translate.instant('BENUTZER_VERSCHIEBEN_NACH'),
        subMenu: tmpSubmenu
      },
      "separator",
      {
        name:  this.translate.instant('BENUTZER_LOESCHEN'),
        shortcut: "Alt + L",
        action: () =>
        {
          this.deleteUser(event);
        },
        disabled: (!params.node.data.loesch),
        icon: '<i class="fa fa-ban cis-color-berechtigung-rot"></i>'
      },
      {
        name: this.translate.instant('PASSWORT_ZURUECKSETZEN'),
        action: () =>
        {
          //window.alert("Standartberechtigungen laden für Benutzer '" + params.value + "'");
          if (confirm(this.translate.instant('WOLLEN_SIE_PASSWORT_ZURUECKSETZEN')))
          {
            this.resetUserPassword(params)
          }
        },
        icon: '<i class="ti-key"></i>'
      },
    /*  {
        name: this.translate.instant('STANDARD_BERECHTIGUNG_LADEN'),
        action: () =>
        {
          //window.alert("Standartberechtigungen laden für Benutzer '" + params.value + "'");
          if (confirm(this.translate.instant('WOLLEN_SIE_STANDARD_BERECHTIGUNG_LADEN')))
          {
            this.resetUserPermissions(params)
          }
        },
        icon: '<i class="fa fa-list-ul"></i>'
      },  */
      "separator",
      {
        name: !params.node.data.loesch ? this.translate.instant('BENUTZER_DEAKTIVIEREN') : this.translate.instant('BENUTZER_AKTIVIEREN'),
        checked: (params.node.data.loesch),
        action: () =>
        {
          var rowsToUpdate = this.gridApi.getSelectedRows();
          rowsToUpdate.forEach(selectedRow =>
          {
            if (selectedRow.knotenname.length == 3)
            {
              var tmpLoesch = selectedRow.loesch;
              selectedRow.loesch = !tmpLoesch;
            }
          });
          this.gridApi.updateRowData({ update: rowsToUpdate });
          this.storeInJson(this.gridApi, "deleteNode");
        },
        icon: !params.node.data.loesch ? '<i class="fa fa-times-circle cis-color-berechtigung-rot"></i>' : '<i class="fa fa-check-circle"></i>'
      }
    ];
    return result;
  }

  getGruppenMenu(params)
  {

    var parentNode = params.node.parent;
   // var grandParentNode = parentNode.parent;
    var parentSiblings = parentNode.childrenAfterFilter;
    var tmpSubmenu = Array();
    //var tmpNodeName = params.node.key;
    if (parentSiblings != null && parentSiblings != undefined)
    {
      parentSiblings.forEach(element => {
        //if (element.key != parentNode.key)
        //{
          var tmpElement =
          {
            name: element.key,
            action: () =>
            {

           //   alert("Verschieben nach '" + element.key + "' gewählt");
              this.gruppenVererbungSpeichern(element.key, params.value);
            },
            icon: '<i class="la la-users mr-3 font-18" style ="margin-left: 12px"></i>'
          };
          if (tmpElement != null)
            if (!element.key.startsWith("#") && element.key != params.value)
            {
            tmpSubmenu.push(tmpElement);
           }
      });
    }

    var result = [
      {
        name: this.translate.instant('BERECHTIGUNG_VON_GRUPPE_ERBEN'),
        subMenu: tmpSubmenu
      },
      {
        name:  this.translate.instant('GRUPPE_LOESCHEN'),
        shortcut: "Alt + L",
        action: () =>
        {
          //window.alert("Löschen von " + params.value);
          this.deleteGroup(event);
        },
        icon: '<i class="fa fa-ban cis-color-berechtigung-rot"></i>'
      } 
    ];
    return result;
  }

  getKundenMenu(params)
  {
    var result = [
      {
        name: this.translate.instant("KUNDE_LOESCHEN"),
        shortcut: "Alt + L",
        action: () =>
        {
          this.deleteCustomer(event)
        },
        icon: '<i class="fa fa-ban cis-color-berechtigung-rot"></i>'
      }
    ];
    return result;
  }

  getAdminMenu(params)
  {
    var result = [

      {
        name:  this.translate.instant("PASSWORT_ZURUECKSETZEN"),
        action: () =>
        {
          //window.alert("Standartberechtigungen laden für Benutzer '" + params.value + "'");
          if (confirm( this.translate.instant("WOLLEN_SIE_PASSWORT_ZURUECKSETZEN")))
          {
            this.resetAdminOperatorPassword(params)
          }
        },
        icon: '<i class="ti-key"></i>'
      },
      {
        name: this.translate.instant("ADMIN_OPERATOR_LOESCHEN"),
        shortcut: "Alt + L",
        action: () =>
        {
          this.deleteAdmin(event);
        },
        disabled: (!params.node.data.loesch),
        icon: '<i class="fa fa-ban cis-color-berechtigung-rot"></i>'
      },
      "separator",
      {
        name: !params.node.data.loesch ? params.node.data.level +  this.translate.instant("DEAKTIVIEREN") : params.node.data.level + this.translate.instant("AKTIVIEREN"),
        checked: (params.node.data.loesch),
        action: () =>
        {
          var rowsToUpdate = this.grid2Api.getSelectedRows();
          rowsToUpdate.forEach(selectedRow =>
          {
            var tmpLoesch = selectedRow.loesch;
            if (tmpLoesch == 'L')
              tmpLoesch = "";
            else
              tmpLoesch = "L";
            selectedRow.loesch = tmpLoesch;
          });
          this.grid2Api.updateRowData({ update: rowsToUpdate });
          this.storeInJson(this.grid2Api, "deleteAdminNode");
        },
        icon: !params.node.data.loesch ? '<i class="fa fa-times-circle cis-color-berechtigung-rot"></i>' : '<i class="fa fa-check-circle"></i>'
      }
    ];
    return result;
  }

  getNodeByName(gridApi, targetName)
  {
    var node;
    var rows = gridApi.rowModel.rowsToDisplay;
    rows.forEach(element => {
      if (element.key === targetName)
      {
        node = element;
        return node;
      }
    });

    return node;
  }

  storeInJson(gridApi, action)
  {
    var result = '';
    var nodes = gridApi.rowModel.rowsToDisplay;
    var resultData = [];

    for (var i=0; i<nodes.length; i++)
    {

      result = result.concat(JSON.stringify(nodes[i].data));
      resultData.push(nodes[i].data);
    }
    console.info("JSON: " + result);
    gridApi.setRowData(resultData);
    this.storeJSONData("01", resultData, action);
  }


  gruppenVererbungSpeichern(von_gruppe, nach_gruppe)
  {

    this.spinnerService.show();
    let params = new HttpParams();
    params = params.append("von_gruppe", von_gruppe.trim());
    params = params.append("nach_gruppe", nach_gruppe.trim());
    params = params.append("customer", this.selectCustomer);
    //params = params.append("nodeType", type);
    dataService.call('BenutzerverwaltungView', 'vererbungGruppe', params).subscribe((result) =>
    {

      this.spinnerService.hide();
      if (result != null)
      {
        this.alertService.addToast_Success("Berechtigung",  this.translate.instant("BERECHTIGUNG_ERFOLGREICH_GRUPPE_UEBERTRAGEN"));

        console.info('returned: ' + JSON.stringify(result));
      } 

    })

  }

  resetUserPermissions(params)
  {
    var rowsToUpdate = this.gridApi.getSelectedRows();
    var userLoginToReset = [];
    rowsToUpdate.forEach(element => {
      var tmpNames = element.knotenname;
      if (tmpNames.length == 3)
      {
        var tmpLoginId = element.loginid;
        userLoginToReset.push(tmpLoginId);
      }
    });
    console.info("Users found:" + userLoginToReset)
    if (userLoginToReset.length > 0)
    {
      let params = new HttpParams();
      var jsonArray = JSON.stringify(userLoginToReset);

      params = params.append("userstoreset", jsonArray);
      params = params.append("customer", this.selectCustomer);

      dataService.call('BenutzerverwaltungView', 'resetUserPermission01', params).subscribe((result) =>
      {
        if (result != null)
        {
          //
          console.info('returned: ' + JSON.stringify(result));
          this.alertService.addToast_Success("Berechtigung", this.translate.instant("BERECHTIGUNG_ERFOLGREICH_GRUPPE_UEBERTRAGEN"));

          this.gridApi.deselectAll();
        }

      
      })
    }
  }

  resetUserPassword(params)
  {
    var rowsToUpdate = this.gridApi.getSelectedRows();
    var userLoginToReset = [];
    rowsToUpdate.forEach(element => {
      var tmpNames = element.knotenname;
      if (tmpNames.length == 3)
      {
        var tmpLoginId = element.loginid;
        userLoginToReset.push(tmpLoginId);
      }
    });
    console.info("Users found:" + userLoginToReset)
    if (userLoginToReset.length > 0)
    {
      let params = new HttpParams();
      var jsonArray = JSON.stringify(userLoginToReset);

      params = params.append("userstoreset", jsonArray);
      params = params.append("customer", this.selectCustomer);

      dataService.call('BenutzerverwaltungView', 'resetUserPassword01', params).subscribe((result) =>
      {
        if (result != null)
        {
         
          this.alertService.addToast_Success(this.translate.instant("PASSWORT_ZURUECKSETZEN"), this.translate.instant("PASSWORT_ERFOLGREICH_ZURUECKGESETZT"));

          console.info('returned: ' + JSON.stringify(result));
          this.gridApi.deselectAll();
        }

    
      })
    }
  }

  clearBenutzerInput()
  {

  this.modelCustomer  = "";
  this.modelSprache = "";
  this.modelEmail = "";
  this.modelName = "";
  this.modelLoginID = "";
   this.modelSprache = "";
  }



  resetAdminOperatorPassword(aggrid_params)
  {

    var userLoginToReset = [];

    userLoginToReset.push(aggrid_params.node.data.loginid);

        let params = new HttpParams();
      params = params.append("userstoreset", JSON.stringify(userLoginToReset));
      params = params.append("customer", this.selectCustomer);

      dataService.call('BenutzerverwaltungView', 'resetUserPassword01', params).subscribe((result) =>
      {
        if (result != null)
        {
          this.alertService.addToast_Success(this.translate.instant("PASSWORT_ZURUECKSETZEN"), this.translate.instant("PASSWORT_ERFOLGREICH_ZURUECKGESETZT"));

          console.info('returned: ' + JSON.stringify(result));
          this.gridApi.deselectAll();
        }

   

      })
    }
  }



