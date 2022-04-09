import * as React from 'react';
import '../../../../Style/Spaces.css';
import { Document, Page, pdfjs } from 'react-pdf';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const PDFViewer = props => {
    const { content } = props;

    var pdf = new PDFAnnotate(
        'pdf-container',
        'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
        {
            onLoading(message) {
                console.log(`loading statate updated : ${message}`);
                $('body').loading({
                    message,
                    stoppable: false,
                });
            },
            onPageUpdated(page, oldData, newData) {
                console.log(page, oldData, newData);
            },
            ready() {
                console.log('Plugin initialized successfully');
                pdf.loadFromJSON(sampleOutput);
                pdf.toggleHighlight(false);
                pdf.setPage(1);
                displayPage();

                $('body').loading('stop');
            },
            scale: 1.5,
            pageImageCompression: 'MEDIUM', // FAST, MEDIUM, SLOW(Helps to control the new PDF file size)
        },
    );

    function displayPage() {
        $('#lb-page').html(`${pdf.active_canvas} of ${pdf.number_of_pages} page`);
      }

    function scrollToPage(pageNum) {
        $('html, body').animate({
            scrollTop: $(`#page-${pageNum}-canvas`).offset().top,
        });
    }

    function prevPage() {
        let pageNum = pdf.active_canvas;
        console.log(pageNum);

        if (pageNum <= 1) {
            return;
        }
        pageNum--;
        pdf.setPage(pageNum);

        scrollToPage(pageNum);
        displayPage();
    }

    function nextPage() {
        let pageNum = pdf.active_canvas;

        if (pageNum >= pdf.number_of_pages) {
            return;
        }
        pageNum++;
        pdf.setPage(pageNum);

        scrollToPage(pageNum);
        displayPage();
    }

    function enableHighlight(event) {
        event.preventDefault();
        changeActiveTool(event);
        pdf.enableHighlight();
    }

    function enablePointer(event) {
        event.preventDefault();
        changeActiveTool(event);
        pdf.enablePointer();
    }

    function enablePencil(event) {
        event.preventDefault();
        changeActiveTool(event);
        pdf.enablePencil();
    }

    function enableAddText(event) {
        event.preventDefault();
        changeActiveTool(event);
        pdf.enableAddText();
    }

    function deleteSelectedObject(event) {
        event.preventDefault();
        pdf.deleteSelectedObject();
    }

    function clearPage() {
        pdf.clearActivePage();
    }

    function showPdfData() {
        pdf.serializePdf(function (string) {
            $('#dataModal .modal-body pre')
                .first()
                .text(JSON.stringify(JSON.parse(string), null, 4));
            PR.prettyPrint();
            $('#dataModal').modal('show');
        });
    }
    function savePDF() {
        // pdf.savePdf();
        pdf.savePdf('output.pdf'); // save with given file name
    }
    return (
        <>
            <div class="toolbar">
                <div class="tool">
                    <button class="tool-button active" onclick={prevPage}>
                        prev
                    </button>
                    <label id="lb-page"></label>
                    <button class="tool-button active" onclick={nextPage}>
                        next
                    </button>
                </div>
                <div class="tool">
                    <label for="">Brush size</label>
                    <input
                        type="number"
                        class="form-control text-right"
                        value="1"
                        id="brush-size"
                        max="50"
                    />
                </div>
                <div class="tool">
                    <label for="">Font size</label>
                    <select id="font-size" class="form-control">
                        <option value="10">10</option>
                        <option value="12">12</option>
                        <option value="16" selected>
                            16
                        </option>
                        <option value="18">18</option>
                        <option value="24">24</option>
                        <option value="32">32</option>
                        <option value="48">48</option>
                        <option value="64">64</option>
                        <option value="72">72</option>
                        <option value="108">108</option>
                    </select>
                </div>
                <div class="tool">
                    <button class="color-tool active" style="background-color: #212121;"></button>
                    <button class="color-tool" style="background-color: red;"></button>
                    <button class="color-tool" style="background-color: blue;"></button>
                    <button class="color-tool" style="background-color: green;"></button>
                    <button class="color-tool" style="background-color: yellow;"></button>
                </div>
                <div class="tool">
                    <button class="tool-button active">
                        <i
                            class="fa fa-hand-paper-o"
                            title="Free Hand"
                            onclick="enableSelector(event)"
                        ></i>
                    </button>
                </div>
                <div class="tool">
                    <button class="tool-button active" onclick={enableHighlight}>
                        highlight
                    </button>
                </div>
                <div class="tool">
                    <button class="tool-button active" onclick={enablePointer}>
                        pointer
                    </button>
                </div>
                <div class="tool">
                    <button class="tool-button">
                        <i class="fa fa-pencil" title="Pencil" onclick={enablePencil}></i>
                    </button>
                </div>
                <div class="tool">
                    <button class="tool-button">
                        <i class="fa fa-font" title="Add Text" onclick={enableAddText}></i>
                    </button>
                </div>
                <div class="tool">
                    <button class="tool-button">
                        <i
                            class="fa fa-long-arrow-right"
                            title="Add Arrow"
                            onclick="enableAddArrow(event)"
                        ></i>
                    </button>
                </div>
                <div class="tool">
                    <button class="tool-button">
                        <i
                            class="fa fa-square-o"
                            title="Add rectangle"
                            onclick="enableRectangle(event)"
                        ></i>
                    </button>
                </div>
                <div class="tool">
                    <button class="tool-button">
                        <i
                            class="fa fa-picture-o"
                            title="Add an Image"
                            onclick="addImage(event)"
                        ></i>
                    </button>
                </div>
                <div class="tool">
                    <button class="btn btn-danger btn-sm" onclick={deleteSelectedObject}>
                        <i class="fa fa-trash"></i>
                    </button>
                </div>
                <div class="tool">
                    <button class="btn btn-danger btn-sm" onclick={clearPage}>
                        Clear Page
                    </button>
                </div>
                <div class="tool">
                    <button class="btn btn-info btn-sm" onclick={showPdfData}>
                        {}
                    </button>
                </div>
                <div class="tool">
                    <button class="btn btn-light btn-sm" onclick={savePDF}>
                        <i class="fa fa-save"></i> Save
                    </button>
                </div>
            </div>
            <div id="pdf-container"></div>

            <div
                class="modal fade"
                id="dataModal"
                tabindex="-1"
                role="dialog"
                aria-labelledby="dataModalLabel"
                aria-hidden="true"
            >
                <div class="modal-dialog modal-lg" role="document">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="dataModalLabel">
                                PDF annotation data
                            </h5>
                            <button
                                type="button"
                                class="close"
                                data-dismiss="modal"
                                aria-label="Close"
                            >
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div class="modal-body">
                            <pre class="prettyprint lang-json linenums"></pre>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PDFViewer;
