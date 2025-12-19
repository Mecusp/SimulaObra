import React, { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Loader2, Upload, FileText, ImageIcon, X, CheckCircle2 } from 'lucide-react';

// Configure PDF Worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

interface PDFUploaderProps {
    onImageReady: (dataUrl: string) => void;
    onClose: () => void;
}

const PDFUploader: React.FC<PDFUploaderProps> = ({ onImageReady, onClose }) => {
    const [file, setFile] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);
    const [statusText, setStatusText] = useState("");

    // Ref to container to find the rendered canvas hidden
    const hiddenRenderRef = useRef<HTMLDivElement>(null);

    // HELPER: Compress Image to JPEG 0.8 and Resize if massive
    const compressImage = (dataUrl: string): Promise<string> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Max Dimension (2500px is a good balance for blueprints)
                const MAX_DIM = 2500;
                if (width > MAX_DIM || height > MAX_DIM) {
                    if (width > height) {
                        height = (MAX_DIM / width) * height;
                        width = MAX_DIM;
                    } else {
                        width = (MAX_DIM / height) * width;
                        height = MAX_DIM;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.fillStyle = 'white'; // White background for transparency conversion
                    ctx.fillRect(0, 0, width, height);
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 0.8));
                } else {
                    resolve(dataUrl);
                }
            };
            img.onerror = () => resolve(dataUrl);
            img.src = dataUrl;
        });
    };

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const f = e.target.files[0];
            setFile(f);

            if (f.type.includes('image')) {
                // Images: Process immediately
                setProcessing(true);
                setStatusText("Processando imagem...");
                const reader = new FileReader();
                reader.onload = async (ev) => {
                    if (ev.target?.result) {
                        const compressed = await compressImage(ev.target!.result as string);
                        // Small delay to show UI state
                        setTimeout(() => {
                            onImageReady(compressed);
                            onClose();
                        }, 800);
                    }
                };
                reader.readAsDataURL(f);
            } else if (f.type.includes('pdf')) {
                // PDFs: Set state to trigger hidden rendering
                setProcessing(true);
                setStatusText("Renderizando Vetores em Alta Definição...");
            }
        }
    };

    const handlePdfRenderSuccess = () => {
        console.log("PDF: Render Success. Attempting capture...");
        setStatusText("Finalizando captura...");

        // Use a timeout to ensure canvas is fully painted by React-PDF
        setTimeout(() => {
            try {
                if (!hiddenRenderRef.current) return;
                const canvas = hiddenRenderRef.current.querySelector('canvas');

                if (canvas) {
                    // Capture High Res Data
                    const data = canvas.toDataURL('image/jpeg', 0.9); // Initial high-q capture

                    // Further compress and resize if needed
                    compressImage(data).then(finalData => {
                        console.log("PDF: Capture Success. Compressed Length:", finalData.length);
                        onImageReady(finalData);
                        onClose();
                        setProcessing(false);
                    });
                } else {
                    console.error("PDF: Canvas element not found in hidden render ref.");
                    setProcessing(false);
                    setFile(null);
                    alert("Erro ao processar PDF. O navegador falhou ao renderizar. Tente usar uma imagem JPG.");
                }
            } catch (err) {
                console.error("PDF: Capture Error", err);
                setProcessing(false);
                setFile(null);
            }
        }, 800); // Increased timeout significantly to be safe
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">

            {/* Hidden Render Container (Off-screen but DOM active for Canvas generation) */}
            {file && file.type.includes('pdf') && (
                <div ref={hiddenRenderRef} className="absolute top-0 left-0 opacity-0 pointer-events-none -z-50 overflow-hidden w-px h-px">
                    <Document
                        file={file}
                        onLoadSuccess={() => { }}
                        loading={null}
                    >
                        <Page
                            pageNumber={1}
                            scale={1.5} // High Quality (Optimized for Storage/Performance)
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                            onRenderSuccess={handlePdfRenderSuccess}
                        />
                    </Document>
                </div>
            )}

            <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden relative">

                {/* Header */}
                <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-white tracking-tight">Novo Projeto</h2>
                        <p className="text-sm text-zinc-400 mt-1">Importe sua planta baixa para começar.</p>
                    </div>
                    {!processing && (
                        <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-500 hover:text-white">
                            <X size={20} />
                        </button>
                    )}
                </div>

                {/* Content Area */}
                <div className="p-8 bg-zinc-950 min-h-[300px] flex flex-col items-center justify-center">

                    {processing ? (
                        <div className="flex flex-col items-center animate-in fade-in duration-500">
                            <div className="relative mb-6">
                                <div className="w-16 h-16 border-4 border-zinc-800 border-t-primary-500 rounded-full animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <FileText className="text-zinc-600" size={24} />
                                </div>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Importando...</h3>
                            <p className="text-sm text-zinc-500">{statusText}</p>
                        </div>
                    ) : (
                        <div className="w-full">
                            <label className="group relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-zinc-800 rounded-xl hover:border-primary-500/50 hover:bg-zinc-900/50 transition-all cursor-pointer">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 group-hover:border-primary-500/30 group-hover:scale-110 transition-all flex items-center justify-center mb-4 shadow-lg">
                                        <Upload className="w-8 h-8 text-zinc-500 group-hover:text-primary-500 transition-colors" />
                                    </div>
                                    <p className="mb-2 text-sm text-zinc-300 font-medium">
                                        <span className="font-bold text-primary-400">Clique para buscar</span> ou arraste aqui
                                    </p>
                                    <p className="text-xs text-zinc-500">
                                        PDF (Vetorial/Imagem) ou JPG/PNG
                                    </p>
                                </div>
                                <input type="file" className="hidden" accept=".pdf, .jpg, .jpeg, .png" onChange={handleFile} />
                            </label>

                            <div className="mt-6 flex items-start gap-3 bg-zinc-900/50 p-4 rounded-lg border border-zinc-800/50">
                                <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                                <div className="text-xs text-zinc-400 leading-relaxed">
                                    <strong className="text-zinc-300 block mb-1">Dica Pro:</strong>
                                    Para melhor precisão, prefira arquivos PDF originais do arquiteto. Imagens de baixa qualidade podem afetar a precisão do orçamento.
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PDFUploader;