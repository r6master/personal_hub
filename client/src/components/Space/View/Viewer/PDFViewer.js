import * as React from 'react';
import '../../Style/Space.css';

const PDFViewer = props => {
    const { content, isControl, isFollow } = props;

    //pdf가 열렸을 때 initialize pdf
    React.useEffect(() => {
    }, [content]);

    //pdf가 activate 되었을때 
    React.useEffect(() => {
    }, [content.activate]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
    }, []);

    //markup 변경이 일어났을때
    React.useEffect(() => {
    }, []);

    //control 변경이 일어났을때
    React.useEffect(() => {
    }, []);

    //control 권한에 대한 변경이 일어났을때
    React.useEffect(() => {
    }, [isControl]);

    return (
        <>
        </>
    );
};

export default PDFViewer;
