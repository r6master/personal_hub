import Resizer from 'react-image-file-resizer';
import { getBase64Async } from './getBase64Async';

export const convertResizeThumbnail = (file, viewWidth, viewHeight) => {
    console.log(file);
    return new Promise(async (resolve, reject) => {
        const fileUrl = await getBase64Async(file);
        const image = new Image();
        image.src = fileUrl;
        image.onload = e => {
            console.log(e.target.width, e.target.height);
            if (e.target.width > viewWidth || e.target.height > viewHeight) {
                Resizer.imageFileResizer(
                    file,
                    viewWidth,
                    viewHeight,
                    'PNG',
                    100,
                    0,
                    async blob => {
                        console.log(blob);
                        const url = await getBase64Async(blob);
                        const img = new Image();
                        img.src = url;
                        img.onload = e => {
                            console.log(e.target.width, e.target.height);
                        };
                        resolve({ url: url, file: blob });
                    },
                    'blob',
                );
            } else {
                resolve({ url: fileUrl, file: file });
            }
        };
        image.onerror = err => {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(err);
            }
        };
    });
};

// const getRatio = (width, height, viewWidth, viewHeight) => {
//     let ratio = 1;

//     let widthRatio = viewWidth / width;
//     if (height * ratio > viewHeight) {
//         widthRatio = viewHeight / height;
//     }

//     let heightRatio = viewHeight / height;
//     if (width * ratio > viewWidth) {
//         heightRatio = viewWidth / width;
//     }

//     ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

//     return ratio;
// };

// export const convertResizeThumbnail = (file, viewWidth, viewHeight) => {
//     return new Promise(async (resolve, reject) => {
//         const fileUrl = await getBase64Async(file);
//         const img = new Image();
//         img.src = fileUrl;
//         img.onload = async e => {
//             const canvas = document.createElement('canvas');
//             const originImage = e.target;
//             let ratio = 1;
//             if (originImage.width > viewWidth || originImage.height > viewHeight) {
//                 ratio = getRatio(originImage.width, originImage.height, viewWidth, viewHeight);
//                 canvas.width = originImage.width * ratio;
//                 canvas.height = originImage.height * ratio;
//                 canvas.getContext('2d').drawImage(originImage, 0, 0, canvas.width, canvas.height);
//                 const image = canvas.toDataURL('image/png', 1.0);
//                 const tmp = await fetch(image);
//                 const blob = await tmp.blob();
//                 resolve({ url: image, file: blob });
//             } else {
//                 resolve({url: fileUrl, file: file});
//             }
//         };
//     });
// };
