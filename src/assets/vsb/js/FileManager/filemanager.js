
function init_smart_file(benutzer_id,benutzerAdministrator_id, modul, sprache, emails_bekommen){
        
    

    if (true){
        
         // elFinder.prototype.i18.en.messages['cmdeditlara'] = 'Berectigung';          
         //   elFinder.prototype.i18.de.messages['cmdeditlara'] = 'Berectigung';
       /*     elFinder.prototype._options.commands.push('editlara');
            elFinder.prototype.commands.editlara = function() {
                this.exec = function(hashes) {
                    alert(1)
    //	            var file = this.files(hashes);
    //	            var hash = file[0].hash;
    //	            var fm = this.fm;
    //	            var url = fm.url(hash);
    //	            var scope = angular.element("body").scope();
    //	            scope.openEditorEdit(url);
                }
                this.getstate = function() {
                // alert(2)
                    return 0;
                }
            } */
        var key ;
        if (modul == "null"){
            modul = "";
            key = "&key="+benutzer_id;
        }else{
            modul = $.trim(modul);
            key = "&key="+benutzer_id+modul;
            modul="&modul="+modul;
        }	
                     var elfinder = $('#hauptDiv').elfinder({
                        url: vsb.s.system.TOMCAT_PATH  + '/vsbsmart_file/elfinder-servlet/connector?id='+benutzer_id+"&benutzerAdministrator_id="+benutzerAdministrator_id+"&sprache="+sprache+"&emails_bekommen="+
                       emails_bekommen+modul+key,
                      //  cors: true,
                         height: 700,
                        lang: sprache   ,
                          cssClass: 'explorer',
                     /*     xhrFields: {
                            'withCredentials' : true
                          }, */ 
                         uiOptions: {
                             // toolbar configuration
                             toolbar: [
                                 ['back', 'forward'],
                                 ['reload'],
                                 ['mkdir', 'upload'],
                                 ['copy', 'cut', 'paste', 'rm'],
                                 ['rename'],
                                 ['view', 'sort'],
                                ['search'],
                               ['fullscreen']
                             ]
                         },
                         contextmenu: {
                             navbar: ['open', '|', 'copy', 'cut', 'paste', 'duplicate', '|', 'rm', '|', 'info'],
                             cwd: ['reload', 'back', '|', 'upload', 'mkdir', 'paste', '|', 'info'],
                             files: [
                                 'open', 'quicklook', 'sharefolder', '|', 'download', '|', 'copy', 'cut', 'paste', 'rm', '|', 'rename', '|', 'info'
                             ]
                         },
                         ui: ['toolbar', 'tree', 'stat'],
                        height: $(window).height() - 20
                     }).elfinder('instance');
                     
                     
                     
                     
    
                
    }else{
                    $('#elfinder').elfinder(	
                // 1st Arg - options
                {lang: sprache   ,
                    // Disable CSS auto loading
                    cssAutoLoad: false,
                    // Base URL to css/*, js/*
                    baseUrl: './',
                    // Connector URL
                    url: '/vsbsmart_file/elfinder-servlet/connector?id=<%=benutzer.getBenutzer_ID()%>',
                    // Callback when a file is double-clicked
                    getFileCallback: function(file) {
                // Datei auswÃ¤hlen   alert(file)
                    },
                    uiOptions: {
                        // toolbar configuration
                        toolbar: [
                            ['back', 'forward'],
                            ['reload'],
                            ['mkdir', 'upload'],
                            ['copy', 'cut', 'paste', 'rm'],
                            ['rename'],
                            ['view', 'sort']
                        ]
                    },
                    contextmenu: {
        
                        navbar: ['open', 'download', '|', 'upload', 'mkdir', '|',  'duplicate', '|', '|', 'rename', '|', 'places', 'info', 'chmod', 'netunmount'],
    
                        cwd: ['undo', 'redo', '|', 'back', 'up', 'reload', '|', 'upload', 'mkdir', 'mkfile', 'paste', '|', '|', 'view', 'sort', 'selectall', 'colwidth', '|', 'info', '|', 'fullscreen', '|'],
                        // current directory file menu
                        files: ['getfile', '|', 'open', 'download', 'opendir', 'quicklook', '|', 'upload', 'mkdir', '|',  'rename', 'edit', 'resize', '|', 'archive', 'extract', '|', 'selectall', 'selectinvert', '|', 'places', 'info', 'chmod', 'netunmount']
                    },
                    width: '100%',
                    height: $(window).height() - 20
                });
    
    }
    
    }