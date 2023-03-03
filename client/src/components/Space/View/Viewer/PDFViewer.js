import * as React from 'react';
import '../../Style/Space.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';

const PDFViewer = props => {
    const { content, isControl, isFollow } = props;

    //pdf가 열렸을 때 initialize pdf
    React.useEffect(() => {
        //1.page rendering
        //2.event handler
    }, []);

    //pdf가 activate 되었을때
    React.useEffect(() => {
        //1.page rendering
        //2.event handler
    }, [content.activate]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        //1.event handler
    }, []);

    //markup 변경이 일어났을때
    React.useEffect(() => {
        //1.변경사항 확인
        //2.변경된 markup출력
    }, []);

    //control 변경이 일어났을때
    React.useEffect(() => {
        //1.변경사항 확인
        //2.변경된 control적용
    }, []);

    //control 권한에 대한 변경이 일어났을때
    React.useEffect(() => {
        //1.page rendering
        //2.event handler
    }, [isControl]);

    return <></>;
};

export default PDFViewer;
