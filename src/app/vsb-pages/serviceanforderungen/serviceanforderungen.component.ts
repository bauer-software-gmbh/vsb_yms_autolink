import { RowNode } from 'ag-grid-community';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
import { AlertService } from '../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import {formatDate} from '@angular/common';
import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';

declare var $;
declare var moment;

@Component({
  selector: 'app-permission',
  templateUrl: './serviceanforderungen.component.html',
})
export class ServiceAnforderungenComponent implements OnInit {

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



  indexLieferadresse = null;
  lieferadresse_beschreibung = "-";
  getRowNodeId;
  excelStyles : any;
  haupttabelle_defaultColDef;
  haupttabelle_contextMenuItems;
  haupttabelle_columnTypes;
  haupttabelle_auswahl_berechtigung : any;
  haupttabelle_bearbeiten_berechtigung : any;
  status_list : any;
  haupttabelle_selectedRow  = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;
  haupttabelle_rowClassRules: any;
  haupttabelle_anzahl_auftraege = "-";
  haupttabelle_columnDefs;
  haupttabelle_rowData:any[];
  haupttabelle_rowSelection;
  tabelle_localeText : any;
  rowGroupPanelShow = "always";
  isRowSelectable;

  isRequiredServiceFirma = false;
  isRequiredHersteller = false;
  isRequiredRechnungskunde = false;

  adressListe = [];
  lieferadresse : any;

  serviceListe = [];
  selectedService: any;

  serviceart : any;

  servicepaket: any;
  servicePaketeListe = [];
  selectedServicePaket: any;

  hersteller: any;
  herstellerListe = [];
  selectedHersteller: any;

  rechnungskunde: any;
  rechnungskundenListe = [];
  selectedRechnungsKunde: any;

  lager: any;
  lagerListe = [];
  selectedLager: any;

  firma: any;
  firmaListe = [];
  selectedFirma: any;

  inputFgnOrdNr = '';

  selectedFahrzeug = [];

  //status_list : any;

  error_list = [];


;



  constructor(private spinnerService : NgxLoadingSpinnerService , private translate : TranslateService, public globalService : GlobalService, private _script: ScriptLoaderService, private dataService : DataService, private alertService : AlertService) {

    this.serviceart = "-1";
    this.selectedFirma = 0;
    this.lieferadresse = -1;
    this.selectedHersteller = -1;
    this.selectedLager = -1;
    this.selectedRechnungsKunde = -1;
    this.selectedService = -1;
    this.selectedServicePaket = -1;

    this.haupttabelle_rowSelection = "single";

    registerLocaleData(localeDe, 'de');

    this.haupttabelle_defaultColDef = {
      resizable: true,
      editable: false,
            sortable : true,
      floatingFilter : false,
      filterParams: {
        suppressAndOrCondition: true
    },
     enableRowGroup: true,
      suppressMenu: false
 };

    this.getRowNodeId = function(data) {
      return data.ROW_NUMBER;
    };

    // this.getRowNodeId = function(data) {
    //   return data.MANDA + data.FIRMA + data.HERST + data.IDENT + data.ART + data.SPCOD+ data.SLBSPBEZ+ data.SLBERZEI;
    // };



    this.excelStyles = [
      {
        id: 'header',
        interior: {
          color: '#2a3a4c',
          pattern: 'Solid',

        },
        font: {
          bold: true,
          color: '#F5F5F5'
        }
      }
    ]

    this.haupttabelle_contextMenuItems = (params) =>
    {
      return this.get_ContextMenuItems(params);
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



    this.isRowSelectable = (rowNode) => {
      return true;
    };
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


  ngOnInit() {
    setTimeout(()=> {
      this.set_HauptTabelle();
    }, 500);
    let PROGRAMM_ServiceAnforderungen = 47;
    this.getProgsBerechtigungForUser(PROGRAMM_ServiceAnforderungen);
    this.get_Lieferadresse();
    this.get_ServiceListe();
    this.get_ServicePaketeListe();
    this.get_RechnungsKundenListe();
    this.get_LagerListe();
    this.get_HerstellerListe();
    this.get_FirmaListe();
    //this.get_Status();
 //   this.resetSelection();
  }

  ngAfterViewInit(): void {

//    this._script.load('./assets/js/scripts/form-plugins.js');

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

  set_HauptTabelle() {
    let params = new HttpParams();

    if (this.haupttabelleGrid.api !== undefined)
    {
    var filters = this.haupttabelleGrid.api.getFilterModel();
    var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();
    }

    this.dataService.call('ServicesanforderungenView', 'getHauptTabelle', params).subscribe((data) => {
      if (data != null)
      {
        this.haupttabelle_columnDefs = data.columndef;

        for (let columndef of this.haupttabelle_columnDefs)
        {


          if (columndef.field == 'SERVICEANFORDERUNG_STATUS')
          {
            columndef.headerName = this.translate.instant("STATUS");
            columndef.cellRenderer = 'agGroupCellRenderer',
            columndef.cellRendererParams = {
            innerRenderer: this.cellRendererStatus.bind(this)
         }
            columndef.minWidth = 130;
            columndef.maxWidth = 150;
          }


          if (columndef.field == 'SLBIDENT')
          {
            if (this.haupttabelle_columnDefs.filter(x => x.field == 'SERVICEANFORDERUNG_STATUS').length <= 0)
            {
              columndef.cellRenderer = this.cellRendererIdent.bind(this);
              columndef.minWidth = 285;
           } else {
            columndef.minWidth = 160;
            }

            columndef.supressMenu = true;
            columndef.sortable = true,
            columndef.filterParams = {
              filterOptions: ['contains', 'notContains'],
              textCustomComparator: function (filter, value, filterText) {


                var filterTextLowerCase = filterText.toLowerCase().replace(/\s\s+/g, ' ').replace(/,/g, ';').replace(/ /g, ";");

                var valueLowerCase = value.toString().toLowerCase().trim();


                switch (filter) {
                  case 'contains':

                    const filterValuesToInclude = filterTextLowerCase.split(";")

                  if (filterValuesToInclude.length <= 1)
                    {
                    return checkContains(valueLowerCase, filterTextLowerCase);
                    } else {
                      return filterValuesToInclude.includes(valueLowerCase);
                    }
                    case 'notContains':
                    const filterValuesToExclude = filterTextLowerCase.split(";")

                    if (filterValuesToExclude.length <= 1)
                    {
                    return checkContains(valueLowerCase, filterTextLowerCase);
                    } else {
                      return !filterValuesToExclude.includes(valueLowerCase);
                    }

                  case 'equals':
                    return valueLowerCase === valueLowerCase;
                  case 'notEqual':
                    return valueLowerCase != valueLowerCase;
                  case 'startsWith':
                    return valueLowerCase.indexOf(valueLowerCase) === 0;
                  case 'endsWith':
                    var index = valueLowerCase.lastIndexOf(valueLowerCase);
                    return index >= 0 && index === (valueLowerCase.length - valueLowerCase.length);
                  default:
                    // should never happen
                    console.warn('invalid filter type ' + filter);
                    return false;
                }
              }
            }
          }
        }

        for (let rowdata of data.rowdata)
        {
          if (rowdata.hasOwnProperty("SERVICEANFORDERUNG_STATUS"))
          {
            rowdata.SERVICEANFORDERUNG_STATUS = this.translate.instant(rowdata.SERVICEANFORDERUNG_STATUS);
          }
        }

        this.haupttabelleGrid.api.setRowData(data.rowdata);

        this.haupttabelleGrid.api.setFilterModel(filters);
        this.haupttabelleGrid.api.forEachNode((node: RowNode, index: number) => {
         // adapt with you own unique role-id rule
         const selectNode = selectedRows.some((row) => { return row.FZDREFNR === node.data.FZDREFNR; });

         if (selectNode) {
            node.setSelected(true, false);
         }
       });


        this.get_Status();


        setTimeout(() => {
          this.onresize(this.haupttabelleGrid.api, this.haupttabelleGrid.columnApi, this.haupttabelle_columnDefs);
        }, 100);
        this.haupttabelle_anzahl_auftraege =   this.haupttabelleGrid.api.getDisplayedRowCount();
        //this.checkCountServiceanforderungen();
      }
    });



  }

  resetSelection()
  {
    this.serviceart = -1;        //Adresse
   this.selectedFirma = 0;
    //selected 'Alle'
    this.lieferadresse = -1;
    this.selectedHersteller = -1;
    this.selectedLager = -1;
    this.selectedRechnungsKunde = -1;
    this.selectedService = -1;
    this.selectedServicePaket = -1;
   }

  onExcelExport(only_selected) {
    //var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();

    console.log(this.haupttabelle_columnDefs);

    var timeDate = formatDate(new Date(), 'yyyy.MM.dd_hh.mm.ss', 'de');
    var params = {
      fileName: "YMS_" + this.translate.instant("SERVICEANFORDERUNGEN") + "_" + timeDate + ".xlsx",
      sheetName: this.translate.instant("SERVICEANFORDERUNGEN"),
      onlySelected: only_selected
    }
    this.haupttabelleGrid.api.exportDataAsExcel(params);
  }

  autoSizeAll(gridColumnApi) {
    var allColumnIds = [];
    gridColumnApi.getAllColumns().forEach(function(column) {
      allColumnIds.push(column.colId);
    });
    gridColumnApi.autoSizeColumns(allColumnIds);
  }

  updateHaupttabelle() {
    let params = new HttpParams();
    params = params.append("fzgs",  JSON.stringify(this.selectedFahrzeug));
    this.dataService.call('ServicesanforderungenView', 'getHauptTabelle', params).subscribe((data) => {
      if (data != null)
      {
        this.haupttabelleGrid.api.updateRowData({
          update: data.rowdata
        });
      }
      this.haupttabelle_anzahl_auftraege =   this.haupttabelleGrid.api.getDisplayedRowCount();
    });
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
        this.haupttabelle_auswahl_berechtigung = data[4];
        this.haupttabelle_bearbeiten_berechtigung = data[21]

        setTimeout(()=>
        {
          $('.selectpicker').selectpicker('refresh');
        }, 350);



      }
    })
  }


  onServiceArtChange()
  {

    setTimeout(()=>
    {
      $('.selectpicker').selectpicker('refresh');
    }, 500);


    /*
    if (this.serviceart == 4)
    {

      setTimeout(()=> {
        $("#idLieferadresseSelect2").select2({
       placeholder: this.translate.instant("LIEFERADRESSE_AENDERN"),
          allowClear: true
        });

     $(document).ready(() => {
          $("#idLieferadresseSelect2").off("select2:select").on("select2:select", () =>  {
            this.indexLieferadresse = $("#idLieferadresseSelect").val();
          });
        })
      }, 400);

      setTimeout(()=>
{
  $('.selectpicker').selectpicker('refresh');
}, 500);


    } else {
      setTimeout(()=>
      {
        $('.selectpicker').selectpicker('refresh');
      }, 500);

    }
    */

  }

  get_Lieferadresse()
  {

    this.lieferadresse_beschreibung = "-";
    this.indexLieferadresse = null;
    let params = new HttpParams();
    this.dataService.call('ServicesanforderungenView', 'getAdressenListe', params).subscribe((data) => {
      if (data != null)
      {
        this.adressListe = data;

        // setTimeout(()=> {
        //   $("#idLieferadresseSelect").select2({
        //  placeholder: this.translate.instant("LIEFERADRESSE_AENDERN"),
        //     allowClear: true
        //   });

        //   $(document).ready(() => {
        //     $("#idLieferadresseSelect").off("select2:select").on("select2:select", () =>  {
        //       this.indexLieferadresse = $("#idLieferadresseSelect").val();
        //     });
        //   })
        // }, 400);



      }
    })
   }

  get_ServiceListe() {
    let params = new HttpParams();
    if (this.isRequiredServiceFirma && this.selectedFirma != '-1')
      params = params.append('firma_optional', this.firmaListe[this.selectedFirma][0]);
    this.serviceListe = [];
    this.dataService.call('ServicesanforderungenView', 'getServiceListe', params).subscribe((data) => {
      if (data != null){
        this.serviceListe = data;


        setTimeout(()=>
        {
          $('.selectpicker').selectpicker('refresh');
        }, 150);



      }
    })
   }

   get_HerstellerListe() {
    let params = new HttpParams();
    if (this.isRequiredServiceFirma && this.selectedFirma != '-1')
        params = params.append('firma_optional', this.firmaListe[this.selectedFirma][0]);
    this.herstellerListe = [];
    this.dataService.call('ServicesanforderungenView', 'getHerstellerListe', params).subscribe((data) => {
      if (data != null){
        this.herstellerListe = data;

        if (this.herstellerListe.length == 1)
        {
          this.selectedHersteller = 0;
        }

        setTimeout(()=>
        {
          $('.selectpicker').selectpicker('refresh');
        }, 350);




      }
    })
   }


   get_RechnungsKundenListe() {
    let params = new HttpParams();
    if (this.isRequiredServiceFirma && this.selectedFirma != '-1')
      params = params.append('firma_optional', this.firmaListe[this.selectedFirma])[0];
    this.rechnungskundenListe = [];
    this.dataService.call('ServicesanforderungenView', 'get_Rechnungskunde_Liste_KDNKNDNR_ADRADRNR_ADRNAME1', params).subscribe((data) => {
      if (data != null){
        this.rechnungskundenListe = data;

        if (this.rechnungskundenListe.length == 1)
        {
          this.selectedRechnungsKunde = 0;
        }

      }
    })
  }

  get_ServicePaketeListe()
  {
    let params = new HttpParams();
    if (this.haupttabelle_selectedRow != null)
    {
      params = params.append('MANDA', this.haupttabelle_selectedRow.MANDA);
      params = params.append("REFNR",  this.haupttabelle_selectedRow.REFNR);
    }
    if (this.isRequiredHersteller && this.selectedHersteller != '-1')
      params = params.append("hersteller_optional",  this.herstellerListe[this.selectedHersteller][0]);
    if (this.isRequiredServiceFirma && this.selectedFirma != '-1')
      params = params.append('firma_optional', this.firmaListe[this.selectedFirma][0]);
    if (this.isRequiredRechnungskunde && this.selectedRechnungsKunde != '-1')
      params = params.append('kunde_optional', this.rechnungskundenListe[this.selectedRechnungsKunde][0]);
    this.dataService.call('ServicesanforderungenView', 'getServicePaketListe', params).subscribe((data) => {
    if (data != null)
    {
      this.servicePaketeListe = data;

      setTimeout(()=>
      {
        $('.selectpicker').selectpicker('refresh');
      }, 150);

      }
    });
  }

  get_LagerListe()
  {
    let params = new HttpParams();
    if (this.isRequiredServiceFirma && this.selectedFirma != '-1')
        params = params.append('firma_optional', this.firmaListe[this.selectedFirma][0]);
    this.lagerListe = [];
    this.dataService.call('ServicesanforderungenView', 'getLagerListe', params).subscribe((data) => {
      if (data != null)
      {
        this.lagerListe = data;

        setTimeout(()=>
        {
          $('.selectpicker').selectpicker('refresh');
        }, 150);




      }
    });
  }

  get_FirmaListe()
  {
    let params = new HttpParams();
    this.firmaListe = [];
    this.dataService.call('ServicesanforderungenView', 'getFirmaListe', params).subscribe((data) => {
      if (data != null)
      {
        this.firmaListe = data;

        setTimeout(()=>
        {
          $('.selectpicker').selectpicker('refresh');
        }, 350);



      }
    });
  }

  haupttabelle_onSelectionChanged() {
  var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();
    this.selectedFahrzeug = [];
    selectedRows.forEach(selectedRow => {
      var obj = {
        MANDA:      selectedRow.MANDA,
        FIRMA:      selectedRow.FIRMA,
        REFNR:      selectedRow.REFNR,
        HERST:      selectedRow.HERST,
        IDENT:      selectedRow.IDENT,
        ART:        selectedRow.ART,
        SPCOD:      selectedRow.SPCOD,
        UEBREF:     selectedRow.UEBREF,
        SLBART:     selectedRow.SLBART,
        SLBSPBEZ:   selectedRow.SLBSPBEZ,
        SLBRECKZ:   selectedRow.SLBRECKZ,
        SLBAUKDN:   selectedRow.SLBAUKDN,
        SLBREKDN:   selectedRow.SLBREKDN,
        SLBUEBDAT:  selectedRow.SLBUEBDAT,
        SLBUEBZEI:  selectedRow.SLBUEBZEI,
        SLBFIRMA:   selectedRow.SLBFIRMA,
        SLBHERST:   selectedRow.SLBHERST,
        SLBMANDA:   selectedRow.SLBMANDA,
        SLBIDENT:   selectedRow.SLBIDENT,
        SLBTEXT:    selectedRow.SLBTEXT,
        SLBUEBREF:  selectedRow.SLBUEBREF
      };
      this.selectedFahrzeug.push(obj);
      this.haupttabelle_selectedRow = selectedRow;

    })
  }

  checkFgnOrdNr(event)
  {
    this.inputFgnOrdNr = event.value;
  }

  refreshHaupttabelle()
  {
    this.set_HauptTabelle();
  }

  onresize(gridApi, gridColumnApi, columnsDef) {
    if (columnsDef.length <= 13 && columnsDef.length > 0) {
      setTimeout(() => {
          gridApi.sizeColumnsToFit();
      }, 3);
    } else {
      this.autoSizeAll(gridColumnApi);
    }
  }



  anlegen_saf(event)
  {
    var methode='anlegen_saf';
    let params = new HttpParams();
    if ((this.selectedFahrzeug.length == 0 && this.inputFgnOrdNr == '') || (this.serviceart == ''))
    {
      return;
    }

    this.spinnerService.show();


    if (this.inputFgnOrdNr != '')
      params = params.append('txtFgNr', this.inputFgnOrdNr);
    else if (this.selectedFahrzeug.length > 0)
    {
      params = params.append('fgnr_ordnr', JSON.stringify(this.selectedFahrzeug));
      params = params.append('is_multiselect', 'true');
      methode='anlegen_saf_multiselect';
    }
    params = params.append('ddServiceArt_value_select', this.serviceart);

    var tmpValueList = '';
    if (this.serviceart == '4')       //Adresse
      tmpValueList = this.adressListe[this.lieferadresse][0];
    else if (this.serviceart == '2')  //Lager
      tmpValueList = this.lagerListe[this.selectedLager][0];
    else if (this.serviceart == '1')  //Services
      tmpValueList = this.serviceListe[this.selectedService][0];
    else if (this.serviceart == '5')  //Servicepakete
      tmpValueList = this.servicePaketeListe[this.selectedServicePaket][0];
    if (tmpValueList != '')
      params = params.append('value_list', tmpValueList);

    if (this.selectedFirma != '-1')
      params = params.append('ddFirma_value', this.firmaListe[this.selectedFirma][0]);
    if (this.selectedHersteller != '-1')
      params = params.append('ddHersteller_value', this.herstellerListe[this.selectedHersteller][0]);
    if (this.selectedRechnungsKunde != '-1')
      params = params.append('kunde', this.rechnungskundenListe[this.selectedRechnungsKunde][0]);

    this.dataService.call('ServicesanforderungenView', methode, params).subscribe((data) => {
      if (data != null)
      {
        console.info("errorlist:" + data.error_list);

        if (data.error_list != null)
        {
          this.error_list = data.error_list;
          $('#error_list').modal('show');
        }
        else
          this.alertService.addToast_Success(this.translate.instant('SERVICEANFORDERUNGEN'), this.translate.instant('ANFORDERUNG_ERFOLGREICH_IM_SYSTEM_GESPEICHERT'));
      }
      setTimeout(() => {
      //  this.inputFgnOrdNr = '';
      //  this.resetSelection()
        this.refreshHaupttabelle();
      }, 300);
    });


  }


  loeschen_saf()
  {

    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('fzgs', JSON.stringify(this.selectedFahrzeug));

    this.dataService.call('ServicesanforderungenView', 'loeschen_saf', params).subscribe((data) =>
    {
      if (data != null)
      {
        console.info("errorlist:" + data.error_list);

        if (data.error_list != null)
        {
          this.error_list = data.error_list;
          $('#error_list').modal('show');
        }
        else
          this.alertService.addToast_Success(this.translate.instant('SERVICEANFORDERUNGEN'), this.translate.instant('ANFORDERUNG_WURDE_AUS_DEM_SYSTEM_GELOESCHT'));
      }
      setTimeout(() => {
      //  this.resetSelection()
        this.refreshHaupttabelle();
      }, 300);
    });

  }

  closeErrorList()
  {
    $('#error_list').modal('hide');
  }

  onSelectionChangeFirma(event)
  {
    this.isRequiredServiceFirma = true;
    this.isRequiredHersteller = true;
    this.isRequiredRechnungskunde = true;
    this.get_ServiceListe();
    this.get_ServicePaketeListe();
    this.get_LagerListe();
   // this.refreshHaupttabelle();
    this.isRequiredServiceFirma = false;
    this.isRequiredRechnungskunde = true;
    this.isRequiredHersteller = false;
  }

  onSelectionChangeHersteller(event)
  {
    this.isRequiredServiceFirma = true;
    this.isRequiredHersteller = true;
    this.isRequiredRechnungskunde = true;
    this.get_ServicePaketeListe();
  //  this.refreshHaupttabelle();
    this.isRequiredServiceFirma = false;
    this.isRequiredHersteller = false;
    this.isRequiredRechnungskunde = false;
  }

  onSelectionChangeRechnungsKunde(event)
  {
    this.isRequiredServiceFirma = true;
    this.isRequiredHersteller = true;
    this.isRequiredRechnungskunde = true;
    this.get_ServiceListe();
    this.get_ServicePaketeListe();
    this.get_LagerListe();
   // this.refreshHaupttabelle();
    this.isRequiredServiceFirma = false;
    this.isRequiredHersteller = false;
    this.isRequiredRechnungskunde = true;
  }



  get_ContextMenuItems(params)
{

  var result = [];
  if (params.node)
  {
    if (!params.node.isSelected())
    {
    params.node.setSelected(true);
    }

   if (params.node.data.SLBUEBDAT == '0001-01-01' && this.haupttabelle_bearbeiten_berechtigung.charAt(1) == '1')
    {
      result = this.anforderungLoeschen(params);
    }
  }

  return result;
}


anforderungLoeschen(params)
{
  var result = [
    {
      name: this.translate.instant("ANFORDERUNG_LOESCHEN"),
      action: () =>
      {

        this.loeschen_saf();

      },
      icon: '<i class="fa fa-times"></i>'
    }
  ];
  return result;
}



get_Status()
{
  let params = new HttpParams();


  this.dataService.call('ServicesanforderungenView', 'getStatus_List_Programm', params).subscribe((data) => {

    if (data != null)
    {
      this.status_list = data;
      console.log(this.status_list);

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



  cellRendererIdent(params)
  {
    if (params.data === undefined)
    {
      return params.value;
    }

    var html_content;
    if (params.data.SLBUEBDAT == '0001-01-01')
    {
      html_content = '<span class="badge bg-avisierung badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("AUSSTEHEND").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 125px'>" + params.value + "</span>";
    } else {
      html_content = '<span class="badge bg-anlieferung badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("UEBERNOMMEN").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 125px'>" + params.value + "</span>";
    }

    return html_content;
  };

  cellRendererStatus(params)
  {
    if (params.value === undefined)
    {
      return params.value;
    }

  if (params.value == this.translate.instant('UEBERNOMMEN'))
  {
    return '<span class="badge bg-anlieferung badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("UEBERNOMMEN").toUpperCase() + '</span>';
   } else {
    return '<span class="badge bg-avisierung badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("AUSSTEHEND").toUpperCase() + '</span>';
  }
  };


  selectedLieferadresse(index)
  {
    if (index == "")
    {
      this.lieferadresse_beschreibung = "-";
      this.indexLieferadresse  = null;
      return;
    }

    this.indexLieferadresse = index;

    if (index > 0)
    {
      if (true)
      {
        this.lieferadresse_beschreibung = "miguel";

      }
      else
      {
        this.lieferadresse_beschreibung = "hola";
      }
    }
  }
}


function  euCellRenderer(params) {
  if (params.value == '0001-01-01')
  {
    return "-";
  }
  return moment(params.value).format('DD.MM.YYYY');
}


function checkContains(target, lookingFor) {
  return target && target.indexOf(lookingFor) >= 0;
 }


