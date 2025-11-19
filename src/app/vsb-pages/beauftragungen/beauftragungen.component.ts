import { RowNode } from 'ag-grid-community';
import { AlertService } from '../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';

declare var $: any;
declare var moment;

@Component({
  selector: 'app-beauftragungen',
  templateUrl: './beauftragungen.component.html',
})
export class BeauftragungenComponent implements OnInit {

  @ViewChild('haupttabelleGrid') haupttabelleGrid;
 
  @HostListener('window:resize', ['$event'])
  onResize(event) {
        
    this.haupttabelleGrid.api.sizeColumnsToFit();
    
    if (this.status_list.length > 0)
    {
    setTimeout(() => {
        $('.scroller').each(function(){
          $(this).slimScroll({  
              height: ($('.ibox-dynamic-column-height').height() - 100) + "px",
              color: $(this).attr('data-color') || '#71808f',
              railOpacity: '0.9',
              size: '4px',
      });
      });
      }, 200);
    }
  }




  getRowNodeId;

  haupttabelle_defaultColDef;
  haupttabelle_contextMenuItems;
  haupttabelle_columnTypes;
  hauptTab_berechtigung : any;
  haupttabelle_selectedRow  = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;
  haupttabelle_rowClassRules: any;
  haupttabelle_anzahl_auftraege = "-";
  haupttabelle_columnDefs;
  haupttabelle_rowData:any[];
  haupttabelle_rowSelection;
  tabelle_localeText : any;

  isRowSelectable;

  customer_list = [];
  selectedCustomer : any;
  error_list = [];

  gridApi;
  gridColumnApi;
  rowClassRules : any;
  groupDefaultExpanded;
  disableCustomerSelect = false;
  contextMenuItems;
  rowSelection;

  modelMandant = "00001";
  refresh_button_disable = false;

  selectedBeauftragungen = [];

  status: any;
  status_list = [];

  constructor(private translate : TranslateService,private _script: ScriptLoaderService, public globalService : GlobalService,  private dataService : DataService, private alertService : AlertService, private spinnerService : NgxLoadingSpinnerService ) {

    this.groupDefaultExpanded = -1;
    this.haupttabelle_rowSelection = "multiple";

    this.haupttabelle_defaultColDef =
    {
      resizable: true,
      editable: false,
     enableRowGroup: true,
      floatingFilter : false,
      suppressMenu: false
    };

    this.haupttabelle_contextMenuItems = (params) =>
    {
      return [];
    };

    this.haupttabelle_rowClassRules = {

    }

    this.isRowSelectable = (rowNode) => {
      return true;
    };

    
    this.haupttabelle_columnTypes = {

      euDateColumn: {
            valueFormatter: euCellRenderer,
            filterParams:{
  
              // provide comparator function
              comparator: function (filterLocalDateAtMidnight, cellValue) {
                  var dateAsString = cellValue;
                  if (dateAsString == null) return 0;
     
                  console.log(dateAsString);
                  // In the example application, dates are stored as dd/mm/yyyy
                  // We create a Date object for comparison against the filter date
                  var dateParts = dateAsString.split("-");
                  var day = Number(dateParts[2]);
                  var month = Number(dateParts[1]) - 1;
                  var year = Number(dateParts[0]);
          
  
                  var cellDate = new Date(year,month,day);
                if (cellDate < filterLocalDateAtMidnight) {
                  return -1;
                  } else if (cellDate > filterLocalDateAtMidnight) {
                      return 1;
                  } else {
     
                      return 0;
                  }
              }
          }
  
        }
      }
  
  }

  

  ngOnInit() {

    let PROGRAMM_ServiceAnforderungen = 48;

    setTimeout(()=> {
      this.set_HauptTabelle();
      }, 300);

    this.getProgsBerechtigungForUser(PROGRAMM_ServiceAnforderungen);
    this.selectedCustomer = '-1';
    this.getAllCustomers();
  }

  ngAfterViewInit(): void {
//    this._script.load('./assets/js/scripts/form-plugins.js');
  }

  getAllCustomers()
  {
    let params = new HttpParams();
    params = params.append("mandant", this.modelMandant);
    this.dataService.call('BenutzerverwaltungView', 'getAllCustomers01', params).subscribe((data) =>
    {
      if (data != null)
      {
        this.customer_list = data;
        setTimeout(()=>
        {
          $('.selectpicker').selectpicker('refresh');
        }, 1000);

      }
    })
  }

  onFilterTextBoxChanged()
  {
    var tmpObject = <HTMLInputElement> document.getElementById("filter-text-box");
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }

  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr)
    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data != null)
      {
        this.hauptTab_berechtigung = data[21];
      }
    })
  }

  
getAnzahlFiltered()
{

  
  if (this.haupttabelle_anzahl_auftraege == "-")
  {
    return null;
  } 

  if (this.haupttabelleGrid.api !== undefined)
  {

    let anzahl_filtered = this.haupttabelleGrid.api.getModel().rootNode.childrenAfterFilter.length
    

    if (anzahl_filtered == this.haupttabelle_anzahl_auftraege)
    {
      return null;
    }
   return  this.haupttabelleGrid.api.getModel().rootNode.childrenAfterFilter.length;
  }
  return null;
}



  toggleFloatingFilter()
  {
    this.haupttabelleGrid.api.setFilterModel(null);


    this.haupttabelle_defaultColDef.floatingFilter =  !this.haupttabelle_defaultColDef.floatingFilter;

    this.haupttabelle_columnDefs.forEach((colDef, index) => {
    colDef.floatingFilter = !colDef.floatingFilter;
  });


  setTimeout(() => {
    this.haupttabelleGrid.api.setColumnDefs( this.haupttabelle_columnDefs);
    this.haupttabelleGrid.api.refreshHeader();
  }, 10); 
  }


  onSelectionChangeCustomer(event)
  {
    if (this.selectedCustomer == "-1")
      this.selectedCustomer = null;
    this.set_HauptTabelle();
  }

  resetCustomerSelect()
  {
    this.selectedCustomer = undefined;
    this.getAllCustomers();
    this.onSelectionChangeCustomer(null);
  }

  refreshHaupttabelle()
  {
    this.haupttabelle_selectedRow = null;
    this.haupttabelleGrid.api.deselectAll();
    this.set_HauptTabelle();
  }

  autoSizeAll(gridColumnApi) {
    var allColumnIds = [];
    gridColumnApi.getAllColumns().forEach(function(column) {
      allColumnIds.push(column.colId);
    });
    gridColumnApi.autoSizeColumns(allColumnIds);
  }

  set_HauptTabelle() {
    this.refresh_button_disable = true;



    if (this.haupttabelleGrid.api !== undefined)
    {
    var filters = this.haupttabelleGrid.api.getFilterModel();
    var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();
    }


    let params = new HttpParams();
    if (this.selectedCustomer != undefined && this.selectedCustomer != null && this.selectedCustomer != '-1')
      params = params.append('customer', this.customer_list[this.selectedCustomer].id);
    this.dataService.call('BeauftragungenVerwaltungView', 'getBeauftragungen', params).subscribe((data) => {

      this.refresh_button_disable = false;

      if (data != null)
      {
        for (let columndef of data.columndef)
        {

          if (columndef.field == 'BEAIDENT')
          {
            columndef.minWidth = 200;
          //  columndef.cellClass =  "cis_fahrgestellnummer";
          }

          if (columndef.field == 'BEAHERST')
          {
            columndef.minWidth = 80;
          }

          if (columndef.field == "BEAOPTIO")
          {
            columndef.minWidth = 270;
          }

          if (columndef.field == "DILBEZ25")
          {
            columndef.minWidth = 270;
          }
        }


          this.haupttabelle_columnDefs = data.columndef;

        this.haupttabelleGrid.api.setRowData(data.rowdata);

        this.haupttabelleGrid.api.setFilterModel(filters);
        this.haupttabelleGrid.api.forEachNode((node: RowNode, index: number) => {
         // adapt with you own unique role-id rule
         const selectNode = selectedRows.some((row) => { return row.FZDREFNR === node.data.FZDREFNR; });
    
         if (selectNode) {
            node.setSelected(true, false);
         }
       });
 


        setTimeout(() => {
          this.onresize(this.haupttabelleGrid.api, this.haupttabelleGrid.columnApi, this.haupttabelle_columnDefs);
        }, 100);
        this.haupttabelle_anzahl_auftraege =   this.haupttabelleGrid.api.getDisplayedRowCount();
      }

      this.get_Status();
    })
  }

  get_Status()
  {
   /* if (this.haupttabelle_selectedRow == null)
    {
      return;
    } */

    let params = new HttpParams();
   // params = params.append('MANDA', this.haupttabelle_selectedRow.BEAMANDA);
   // params = params.append('FIRMA', this.haupttabelle_selectedRow.BEAFIRMA);
   // params = params.append('REFNR', this.haupttabelle_selectedRow.BEAREFNR);
    this.dataService.call('BeauftragungenVerwaltungView', 'getStatus_List_Programm', params).subscribe((data) => {
      if (data != null)
      {
        this.status_list = data;

    
        if (this.status_list.length > 0)
        {
        setTimeout(() => {
            $('.scroller').each(function(){
              $(this).slimScroll({  
                  height: ($('.ibox-dynamic-column-height').height() - 100) + "px",
                  color: $(this).attr('data-color') || '#71808f',
                  railOpacity: '0.9',
                  size: '4px',
          });
          });
          }, 200);
        }
      }
    })
  }

  onresize(gridApi, gridColumnApi, columnsDef) {
    if (columnsDef.length <= 12 && columnsDef.length > 0) {
      setTimeout(() => {
          gridApi.sizeColumnsToFit();
      }, 3);
    } else {
      this.autoSizeAll(gridColumnApi);
    }
  }

  haupttabelle_onSelectionChanged()
  {
    var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();
    this.selectedBeauftragungen = [];
    selectedRows.forEach(selectedRow => {
      var obj = {
        BEAMANDA:   selectedRow.BEAMANDA,
        BEAFIRMA:   selectedRow.BEAFIRMA,
        BEWEBKID:   selectedRow.BEWEBKID,
        BEABESTNR:  selectedRow.BEABESTNR,
        BEABESPOS:  selectedRow.BEABESPOS,
        BEALOEKZ:   selectedRow.BEALOEKZ,
        BEAHERST:   selectedRow.BEAHERST,
        BEAIDENT:   selectedRow.BEAIDENT,
        BEABART:    selectedRow.BEABART,
        BEAOPTIO:   selectedRow.BEAOPTIO,
        BEAERDAT:   selectedRow.BEAERDAT,
        BEAERZEI:   selectedRow.BEAERZEI,
        BEAERUSR:   selectedRow.BEAERUSR,
        BEABEDAT:   selectedRow.BEABEDAT,
        BEABEZEI:   selectedRow.BEABEZEI,
        BEABEUSR:   selectedRow.BEABEUSR,
        BEAREFNR:   selectedRow.BEAREFNR,
        BEAREFPO:   selectedRow.BEAREFPO,
        BEAREKND:   selectedRow.BEAREKND,
        BEARECKZ:   selectedRow.BEARECKZ,
        BEABEPKT:   selectedRow.BEABEPKT,
        BEAABRDA:   selectedRow.BEAABRDA,
        BEABBEZ1:   selectedRow.BEABBEZ1,
        DILBEZ25:   selectedRow.DILBEZ25,
        BEABBEZ2:   selectedRow.BEABBEZ2
      };
      this.selectedBeauftragungen.push(obj);
      this.haupttabelle_selectedRow = selectedRow;
     // this.get_Status();
    })
  }

  zuruecksetzen(event)
  {
    if (this.selectedCustomer != null)
      this.selectedCustomer = '-1';
    this.refreshHaupttabelle();
  }

  genehmigen(event)
  {
    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('beauftragung', JSON.stringify(this.selectedBeauftragungen));
    this.dataService.call('BeauftragungenVerwaltungView', 'genehmigen', params).subscribe((data) => {

      this.spinnerService.hide();
      if (data != null)
      {

        console.info("errorlist:" + data.error_list);

        if (data.error_list != null)
        {
          this.error_list = data.error_list;
          $('#error_list').modal('show');
        }
        else
        {
        this.alertService.addToast_Success(this.translate.instant('BEAUFTRAGUNGEN'), this.translate.instant('DIE_AUSGEWÄHLTEN_BEAUFTRAGUNGEN_WURDEN_ERFOLGREICH_GENEHMIGT!'));
        }
      }
      setTimeout(() => {
        this.refreshHaupttabelle();
      }, 300);
    });
  }

  ablehnen(event)
  {
    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('beauftragung', JSON.stringify(this.selectedBeauftragungen));
    this.dataService.call('BeauftragungenVerwaltungView', 'ablehnen', params).subscribe((data) => {
     
      this.spinnerService.hide();
     
      if (data != null)
      {

        
        if (data.error_list != null)
        {
          this.error_list = data.error_list;
          $('#error_list').modal('show');
        }
        else
        {
        this.alertService.addToast_Success(this.translate.instant('BEAUFTRAGUNGEN'), this.translate.instant('DIE_AUSGEWÄHLTEN_BEAUFTRAGUNGEN_WURDEN_OHNE_FEHLER_ABGELEHNT!'));
        }

      }
      setTimeout(() => {
        this.refreshHaupttabelle();
      }, 300);
    });
  }

  closeErrorList()
  {
    $('#error_list').modal('hide');
  }

}





function  euCellRenderer(params) {
  if (params.value == '0001-01-01')
  {
    return "-";
  }
  return moment(params.value).format('DD.MM.YYYY');
}
