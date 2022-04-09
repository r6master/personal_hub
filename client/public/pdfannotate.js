const ID_TEXT_CONTAINER = 'text-container';
const ID_PDF_CONTAINER = 'pdf-container';
const ID_POSITION_CONTAINER = 'position-container';

var PDFAnnotate = function (container_id, url, options = {}) {
  this.number_of_pages = 0;
  this.pages_rendered = 0;
  this.active_tool = 1; // 1 - Free hand, 2 - Text, 3 - Arrow, 4 - Rectangle, 5 - highlight, 6 - pointer
  this.fabricObjects = [];
  this.fabricObjectsData = [];
  this.textContents = [];
  this.color = '#212121';
  this.borderColor = '#000000';
  this.borderSize = 1;
  this.font_size = 16;
  this.active_canvas = 0;
  this.container_id = container_id;
  this.url = url;
  this.pageImageCompression = options.pageImageCompression ?
    options.pageImageCompression.toUpperCase() :
    'NONE';
  this.textBoxText = 'Sample Text';
  this.format;
  this.orientation;
  this.pdf;
  var inst = this;

  var loadingTask = pdfjsLib.getDocument(this.url);
  options.onLoading('loading pdf file');

  loadingTask.promise.then(
    function (pdf) {
      options.onLoading('pdf loaded');
      inst.pdf = pdf;

      let scale = options.scale ? options.scale : 1.3;
      inst.number_of_pages = pdf.numPages;

      for (let i = 1; i <= pdf.numPages; i++) {
        pdf.getPage(i).then(function (page) {
          if (typeof inst.format === 'undefined' ||
            typeof inst.orientation === 'undefined') {
            let originalViewport = page.getViewport({ scale: 1 });
            inst.format = [originalViewport.width, originalViewport.height];
            inst.orientation =
              originalViewport.width > originalViewport.height ?
                'landscape' :
                'portrait';
          }

          let viewport = page.getViewport({ scale: scale });
          let canvas = document.createElement('canvas');
          document.getElementById(inst.container_id).appendChild(canvas);
          canvas.className = 'pdf-canvas';
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          context = canvas.getContext('2d');
          
          let renderContext = {
            canvasContext: context,
            viewport: viewport,
          };

          //get text contents
          page.getTextContent().then((textContent) => {
            let content = {};

            content.page = i;
            content.content = textContent;
            content.viewport = viewport;
            content.canvas = canvas;
            content.scale = scale;

            inst.textContents.push(content);
          });
          
          let renderTask = page.render(renderContext);
          renderTask.promise.then(function () {
            inst.pages_rendered++;
            console.log(`render page : ${i}`);
            
            if (inst.pages_rendered == inst.number_of_pages) {
              $('.pdf-canvas').each(function (index, el) {
                $(el).attr('id', 'page-' + (index + 1) + '-canvas');
              });
              inst.initFabric();
            }
          });
        });
      }
    },
    function (reason) {
      console.error(reason);
    }
  );

  this.setPage = function(pageNum) {
    this.active_canvas = pageNum;
  }

  this.initFabric = function () {
    var inst = this;
    let canvases = $('#' + inst.container_id + ' canvas');

    canvases.each(function (index, el) {
      var background = el.toDataURL('image/png');

      //draw objects
      var fabricObj = new fabric.Canvas(el.id, {
        freeDrawingBrush: {
          width: 1,
          color: inst.color,
        },
      });
      inst.fabricObjects.push(fabricObj);
      if (typeof options.onPageUpdated == 'function') {
        fabricObj.on('object:added', function () {
          console.log('object added to canvas')
          var oldValue = Object.assign({}, inst.fabricObjectsData[index]);
          inst.fabricObjectsData[index] = fabricObj.toJSON();
          options.onPageUpdated(
            index + 1,
            oldValue,
            inst.fabricObjectsData[index]
          );
        });
      }
      fabricObj.setBackgroundImage(
        background,
        fabricObj.renderAll.bind(fabricObj)
      );
      $(fabricObj.upperCanvasEl).click(function (event) {
        inst.active_canvas = index;
        inst.fabricClickHandler(event, fabricObj);
        console.log(event.clientX, event.clientY);
      });

      fabricObj.on('mouse:move', function(options) {
        inst.fabricMoveHandler(options.e, fabricObj);
      });
      fabricObj.on('after:render', function () {
        inst.fabricObjectsData[index] = fabricObj.toJSON();
        fabricObj.off('after:render');
      });

      //display text
      inst.displayTextLayer(el, index);

      if (index === canvases.length - 1 && typeof options.ready === 'function') {
        options.onLoading(`pdf rendering completed`);
        options.ready();
      }
    });
  };

  this.displayTextLayer = function(canvas, index) {
    //add highlight interaction layer
    if ($(`#${ID_POSITION_CONTAINER}`).length == 0) {
      options.onLoading(`adding text layer`);

      let $positionContainerDiv = document.createElement("div");
      $positionContainerDiv.setAttribute('id', ID_POSITION_CONTAINER);
      $('#'+ID_PDF_CONTAINER).append($positionContainerDiv);

      console.log('added highlight interaction layer');
    }

    // Create TextLayer Div
    let targetContents = inst.textContents.filter(d=>d.page == index+1);
    if(targetContents.length > 0) {
      let textContent = targetContents[0];

      var canvasOffset = $(`#page-${index+1}-canvas`)[0].getBoundingClientRect();
      var $textLayerDiv = document.createElement("div");
      $textLayerDiv.classList.add("textLayer");
      $textLayerDiv.setAttribute('id', `page-${index+1}-text`);
      $textLayerDiv.setAttribute('page', index+1);
      // container.append($textLayerDiv);
      $(`#${ID_POSITION_CONTAINER}`).append($textLayerDiv);
      
      $textLayerDiv.style.width = Math.floor(textContent.viewport.width) + "px";
      $textLayerDiv.style.height = Math.floor(textContent.viewport.height) + "px";
      
      $textLayerDiv.style.top = `${canvasOffset.top}px`;
      $textLayerDiv.style.left = `${canvasOffset.left}px`;

      var textLayer =  pdfjsLib.renderTextLayer({
        textContent: textContent.content,
        container: $textLayerDiv,
        viewport: textContent.viewport
      });
      textLayer._render();

      console.log(`render text page : ${index}`);

      $textLayerDiv.addEventListener('mouseup', function(event) {
        if (inst.active_tool == 5) {
          var length = window.getSelection().toString().length;
          if(length > 0){
            console.log('highlighting...');
            inst.active_canvas = parseInt(event.currentTarget.getAttribute('page'));
            inst.showHighlight();
          }
        }
      })
    }
  }

  this.toggleHighlight = function(isHighlight) {
    if(isHighlight) {
      $('#'+ID_POSITION_CONTAINER).show();
    } else {
      $('#'+ID_POSITION_CONTAINER).hide();
    }
  }

  this.showHighlight = function() {
    let {pageIndex, coordsPromise} = getSelectionCoords();
    inst.pdf.getPage(pageIndex).then((page) => {
      //retrieve text content data
      let targetContent = inst.textContents.filter(d=>d.page == inst.active_canvas);

      let viewport = page.getViewport({scale: targetContent[0].scale});;
      coordsPromise.then((coords) => {
        let highlightColor = '#ffe351';
        
        coords.forEach(function (rect) {
          let bounds = viewport.convertToViewportRectangle(rect);

          let x1 = Math.min(bounds[0], bounds[2]);
          let y1 = Math.min(bounds[1], bounds[3]);
          let width =  Math.abs(bounds[0] - bounds[2]);
          let height = Math.abs(bounds[1] - bounds[3]);

          let adjustedRect = handleOverlayHighlight(pageIndex, {left: x1, top: y1, width, height});

          let toolObj = new fabric.Rect({
            left: adjustedRect.left,
            top: adjustedRect.top,
            width: adjustedRect.width,
            height: adjustedRect.height,
            fill: highlightColor,
            opacity: 0.3,
            subType: 'highlight'
          });

          if (toolObj) {
            inst.fabricObjects[pageIndex-1].add(toolObj);
          }
        });
      });
    });
  }

  this.fabricMoveHandler = function (event, fabricObj) {
    if (inst.active_tool == 6) {
      //check if the pointer is exists
      let pointerIndex = fabricObj._objects.findIndex((obj)=>obj.subType == 'pointer')
      if (pointerIndex == -1) {
        // add pointer
        toolObj = new fabric.Circle({
          left: event.clientX - fabricObj.upperCanvasEl.getBoundingClientRect().left,
          top: event.clientY - fabricObj.upperCanvasEl.getBoundingClientRect().top,
          radius: 5,
          opacity: 0.5,
          fill: '#FF0000',
          subType: 'pointer'
        });
  
        if (toolObj) {
          fabricObj.add(toolObj);
        }
      } else {
        //move pointer
        let pointer = fabricObj._objects[pointerIndex];
        pointer.left = event.clientX - fabricObj.upperCanvasEl.getBoundingClientRect().left;
        pointer.top = event.clientY - fabricObj.upperCanvasEl.getBoundingClientRect().top;
        pointer.setCoords();
        fabricObj.renderAll();
      }
    }
  }

  this.fabricClickHandler = function (event, fabricObj) {
    var inst = this;
    var toolObj;

    let left = event.clientX - fabricObj.upperCanvasEl.getBoundingClientRect().left;
    let top = event.clientY - fabricObj.upperCanvasEl.getBoundingClientRect().top;

    let selectedObject = inst.fabricObjects[inst.active_canvas].getActiveObject();

    if (inst.active_tool == 2) {
      if(!checkUserClickedInsideObject({left, top}, selectedObject)) {
        toolObj = new fabric.IText(inst.textBoxText, {
          left,
          top,
          fill: inst.color,
          fontSize: inst.font_size,
          selectable: true,
        });
      }
    } else if (inst.active_tool == 4) {
      if(!checkUserClickedInsideObject({left, top}, selectedObject)) {
        toolObj = new fabric.Rect({
          left,
          top,
          width: 100,
          height: 100,
          fill: inst.color,
          stroke: inst.borderColor,
          strokeSize: inst.borderSize,
        });
      } 
    }

    if (toolObj) {
      fabricObj.add(toolObj);
    }
  };

  function getSelectionCoords() {
    let pageIndex = inst.active_canvas;
    let selectedPromise = inst.pdf.getPage(pageIndex).then((_page) => {
      //retrieve text content data
      let targetContent = inst.textContents.filter(d=>d.page == pageIndex);

      if(targetContent.length > 0) {
        let viewport = _page.getViewport({scale: targetContent[0].scale});

        let pageRect = targetContent[0].canvas.getClientRects()[0];  
        let selectionRects = Object.values(window.getSelection().getRangeAt(0).getClientRects());
        let bottomLimit = Math.max.apply(null, selectionRects.filter(d=>d.bottom + d.height < pageRect.bottom + pageRect.height).map(d=>d.bottom + d.height));

        //refine selection rects
        let refinedSelections = refineSelectRect(selectionRects, bottomLimit);
      
        let selected = refinedSelections.map(function (r) {
          let rect = viewport.convertToPdfPoint(r.left - pageRect.x, r.top - pageRect.y).concat(
            viewport.convertToPdfPoint(r.right - pageRect.x, r.bottom - pageRect.y));
          return rect;
        });
        return selected;
      } else {
        console.log('failed to find text');
        return;
      }
    });

    function refineSelectRect(selectionRects, boundBottom) {
      let newLineIndex = 0;
      let refinedSelections = [];

      for (let i=0; i<selectionRects.length; i++) {
        let selection = selectionRects[i];

        // check y bound
        if(selection.y >= boundBottom || i == selectionRects.length -1) {

          //get refined coord
          let rect = createRefinedRect(selectionRects.slice(newLineIndex, selection.y > boundBottom ? i : i+1));

          refinedSelections.push(rect);
          
          //check line break
          if (selection.y > boundBottom) {
            newLineIndex = i+1
          } else {
            newLineIndex = i;
          }
        }
      }

      return refinedSelections;
    }

    function createRefinedRect(domRects) {
      let left = Math.min.apply(null, domRects.map(d=>d.left));
      let top = Math.min.apply(null, domRects.map(d=>d.top));
      let right = Math.max.apply(null, domRects.map(d=>d.right));
      let bottom = Math.max.apply(null, domRects.map(d=>d.bottom));

      let rect = new DOMRect(left, top, right-left, bottom-top);

      return rect;
    }
 
    return {pageIndex: pageIndex, coordsPromise: selectedPromise};
  }

  function handleOverlayHighlight(page, rect) {
    let adjustedRect = rect;
    let highlights = inst.fabricObjects[page-1]._objects.filter(d=>d.subType=='highlight');
    // let overlayIndex = [];

    for(let i=0; i<highlights.length; i++) {
      let highlight = highlights[i];

      // check overlay : left, right, top, bottom
      if((highlight.left >= rect.left && highlight.left + highlight.width <= rect.left + rect.width) && 
        (highlight.top == rect.top && highlight.top + highlight.height == rect.top + rect.height)) {
        //totally included

        //delete
        inst.fabricObjects[page-1].remove(highlight);
        console.log('delete totally overlayed object' + i);
      } else if(
        (highlight.left < rect.left && highlight.left + highlight.width > rect.left) && 
        (highlight.top == rect.top && highlight.top + highlight.height == rect.top + rect.height) 
        || 
        (highlight.left > rect.left && highlight.left < rect.left + rect.width) && 
        (highlight.top == rect.top && highlight.top + highlight.height == rect.top + rect.height)
      ) {
        //partially included

        //adjust rect
        let x1 = Math.min(highlight.left, rect.left);
        let y1 = Math.min(highlight.top, rect.top);
        let x2 =  Math.max(highlight.left + highlight.width,  rect.left + rect.width);
        let y2 = Math.max(highlight.top + highlight.height,  rect.top + rect.height);

        adjustedRect = {left: x1, top: y1, width: Math.abs(x1 - x2), height: Math.abs(y1 - y2)};

        //delete
        inst.fabricObjects[page-1].remove(highlight);
        console.log('delete partially overlayed object' + i);
      }
    }

    return adjustedRect;
  }
};

function checkUserClickedInsideObject(clickCoord, selectedObject) {
  let isInside = false;

  if (selectedObject &&
    (clickCoord.left > selectedObject.left && clickCoord.top > selectedObject.top &&
      clickCoord.left < selectedObject.left + selectedObject.width && clickCoord.top < selectedObject.top + selectedObject.height)
    ) {
      isInside = true;

      console.log('clicked inside of object');
  }

  return isInside;
}

PDFAnnotate.prototype.enableSelector = function () {
  var inst = this;
  inst.active_tool = 0;
  if (inst.fabricObjects.length > 0) {
    $.each(inst.fabricObjects, function (index, fabricObj) {
      fabricObj.isDrawingMode = false;
    });
  }

  inst.toggleHighlight(false);
};

PDFAnnotate.prototype.enableHighlight = function () {
  var inst = this;
  inst.active_tool = 5;
  if (inst.fabricObjects.length > 0) {
    $.each(inst.fabricObjects, function (index, fabricObj) {
      fabricObj.isDrawingMode = false;
    });
  }

  inst.toggleHighlight(true);
};

PDFAnnotate.prototype.enablePointer = function () {
  var inst = this;
  inst.active_tool = 6;
  if (inst.fabricObjects.length > 0) {
    $.each(inst.fabricObjects, function (index, fabricObj) {
      fabricObj.isDrawingMode = false;
    });
  }

  inst.toggleHighlight(false);
};

PDFAnnotate.prototype.enablePencil = function () {
  var inst = this;
  inst.active_tool = 1;
  if (inst.fabricObjects.length > 0) {
    $.each(inst.fabricObjects, function (index, fabricObj) {
      fabricObj.isDrawingMode = true;
    });
  }

  inst.toggleHighlight(false);
};

PDFAnnotate.prototype.enableAddText = function (text) {
  var inst = this;
  inst.active_tool = 2;
  if (typeof text === 'string') {
    inst.textBoxText = text;
  }
  if (inst.fabricObjects.length > 0) {
    $.each(inst.fabricObjects, function (index, fabricObj) {
      fabricObj.isDrawingMode = false;
    });
  }

  inst.toggleHighlight(false);
};

PDFAnnotate.prototype.enableRectangle = function () {
  var inst = this;
  var fabricObj = inst.fabricObjects[inst.active_canvas];
  inst.active_tool = 4;
  if (inst.fabricObjects.length > 0) {
    $.each(inst.fabricObjects, function (index, fabricObj) {
      fabricObj.isDrawingMode = false;
    });
  }

  inst.toggleHighlight(false);
};

PDFAnnotate.prototype.enableAddArrow = function (onDrawnCallback = null) {
  var inst = this;
  inst.active_tool = 3;
  if (inst.fabricObjects.length > 0) {
    $.each(inst.fabricObjects, function (index, fabricObj) {
      fabricObj.isDrawingMode = false;
      new Arrow(fabricObj, inst.color, function () {
        inst.active_tool = 0;
        if (typeof onDrawnCallback === 'function') {
          onDrawnCallback();
        }
      });
    });
  }

  inst.toggleHighlight(false);
};

PDFAnnotate.prototype.addImageToCanvas = function () {
  var inst = this;
  var fabricObj = inst.fabricObjects[inst.active_canvas];

  if (fabricObj) {
    var inputElement = document.createElement('input');
    inputElement.type = 'file';
    inputElement.accept = '.jpg,.jpeg,.png,.PNG,.JPG,.JPEG';
    inputElement.onchange = function () {
      var reader = new FileReader();
      reader.addEventListener(
        'load',
        function () {
          inputElement.remove();
          var image = new Image();
          image.onload = function () {
            fabricObj.add(new fabric.Image(image));
          };
          image.src = this.result;
        },
        false
      );
      reader.readAsDataURL(inputElement.files[0]);
    };
    document.getElementsByTagName('body')[0].appendChild(inputElement);
    inputElement.click();
  }
};

PDFAnnotate.prototype.deleteSelectedObject = function () {
  var inst = this;
  var activeObject = inst.fabricObjects[inst.active_canvas].getActiveObject();
  if (activeObject) {
    if (confirm('Are you sure ?')) {
      inst.fabricObjects[inst.active_canvas].remove(activeObject);
    }
  }
};

PDFAnnotate.prototype.deletePointerObject = function () {
  var inst = this;

  for (let i=0; i<inst.fabricObjects[inst.active_canvas]._objects.length; i++) {
    let object = inst.fabricObjects[inst.active_canvas]._objects[i];

    if(object.subType == 'pointer') {
      inst.fabricObjects[inst.active_canvas].remove(object);
    }
  }
};

PDFAnnotate.prototype.savePdf = function (fileName) {
  var inst = this;
  var format = inst.format || 'a4';
  var orientation = inst.orientation || 'portrait';
  if (!inst.fabricObjects.length) return;
  var doc = new jspdf.jsPDF({ format, orientation });
  if (typeof fileName === 'undefined') {
    fileName = `${new Date().getTime()}.pdf`;
  }

  inst.fabricObjects.forEach(function (fabricObj, index) {
    if (index != 0) {
      doc.addPage(format, orientation);
      doc.setPage(index + 1);
    }
    doc.addImage(
      fabricObj.toDataURL({
        format: 'png',
      }),
      inst.pageImageCompression == 'NONE' ? 'PNG' : 'JPEG',
      0,
      0,
      doc.internal.pageSize.getWidth(),
      doc.internal.pageSize.getHeight(),
      `page-${index + 1}`,
      ['FAST', 'MEDIUM', 'SLOW'].indexOf(inst.pageImageCompression) >= 0 ?
        inst.pageImageCompression :
        undefined
    );
    if (index === inst.fabricObjects.length - 1) {
      doc.save(fileName);
    }
  });
};

PDFAnnotate.prototype.setBrushSize = function (size) {
  var inst = this;
  $.each(inst.fabricObjects, function (index, fabricObj) {
    fabricObj.freeDrawingBrush.width = parseInt(size, 10) || 1;
  });
};

PDFAnnotate.prototype.setColor = function (color) {
  var inst = this;
  inst.color = color;
  $.each(inst.fabricObjects, function (index, fabricObj) {
    fabricObj.freeDrawingBrush.color = color;
  });
};

PDFAnnotate.prototype.setBorderColor = function (color) {
  var inst = this;
  inst.borderColor = color;
};

PDFAnnotate.prototype.setFontSize = function (size) {
  this.font_size = size;
};

PDFAnnotate.prototype.setBorderSize = function (size) {
  this.borderSize = size;
};

PDFAnnotate.prototype.clearActivePage = function () {
  var inst = this;
  var fabricObj = inst.fabricObjects[inst.active_canvas];
  var bg = fabricObj.backgroundImage;
  if (confirm('Are you sure?')) {
    fabricObj.clear();
    fabricObj.setBackgroundImage(bg, fabricObj.renderAll.bind(fabricObj));
  }
};

PDFAnnotate.prototype.serializePdf = function (callback) {
  var inst = this;
  var pageAnnotations = [];
  inst.fabricObjects.forEach(function (fabricObject) {
    fabricObject.clone(function (fabricObjectCopy) {
      fabricObjectCopy.setBackgroundImage(null);
      fabricObjectCopy.setBackgroundColor('');
      pageAnnotations.push(fabricObjectCopy);
      if (pageAnnotations.length === inst.fabricObjects.length) {
        var data = {
          page_setup: {
            format: inst.format,
            orientation: inst.orientation,
          },
          pages: pageAnnotations,
        };
        callback(JSON.stringify(data));
      }
    });
  });
};

PDFAnnotate.prototype.loadFromJSON = function (jsonData) {
  var inst = this;
  var { page_setup, pages } = jsonData;
  if (typeof pages === 'undefined') {
    pages = jsonData;
  }
  if (
    typeof page_setup === 'object' &&
    typeof page_setup.format === 'string' &&
    typeof page_setup.orientation === 'string'
  ) {
    inst.format = page_setup.format;
    inst.orientation = page_setup.orientation;
  }
  $.each(inst.fabricObjects, function (index, fabricObj) {
    if (pages.length > index) {
      fabricObj.loadFromJSON(pages[index], function () {
        inst.fabricObjectsData[index] = fabricObj.toJSON();
      });
    }
  });
};

PDFAnnotate.prototype.setDefaultTextForTextBox = function (text) {
  var inst = this;
  if (typeof text === 'string') {
    inst.textBoxText = text;
  }
};
