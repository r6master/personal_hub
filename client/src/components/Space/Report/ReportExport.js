import React from 'react';
import {
    Page,
    Text,
    View,
    Document,
    Image,
    StyleSheet,
    PDFDownloadLink,
    Font,
} from '@react-pdf/renderer';
import ErrorBoundary from '../../ErrorBoundary';
import { convertTimestampToLocalString } from '../../../utils/formatTime';

import { ReportButton } from '../Style/Space.module.css';
import ReactPdfIcon from './ReactPdfIcon';

const styles = StyleSheet.create({
    page: {
        fontFamily: 'Nanum Gothic',
        color: '#000000',
        backgroundColor: '#FFFFFF',
        padding: '32px',
    },
    section: {
        margin: 10,
        padding: 10,
        flexGrow: 1,
    },
    title: {
        fontSize: '20px',
        marginBottom: '18px',
    },
    summary: {
        border: '1px solid black',
        padding: '8px',
        lineHeight: '1.5px',
        fontSize: 8,
        color: '#000000',
        fontWeight: 'light'
    },
    contents: {
        fontSize: 8,
        color: '#000000',
        fontWeight: 'light'
    },
    contentBox: {
        border: '1px solid black',
        padding: 8,
    },
    note: {
        fontSize: 10,
        color: '#000000',
        margin: 10,
    },
    image: {
        width: '50%',
        height: '50%',
    },
    subTitle: {
        fontSize: 14,
        color: 'rgb(128, 128, 128)',
        marginTop: 12,
        marginBottom: 4,
        fontWeight: 'bold'
    },
    noteTitle: {
        fontSize: 12,
        color: 'rgb(128, 128, 128)',
        marginTop: 12,
        marginBottom: 4,
        fontWeight: 'medium'
    },
    textMinor: {
        fontSize: 8,
        color: 'rgb(128, 128, 128)',
        fontWeight: 'thin'
    },
    textMajor: {
        fontSize: 10,
        color: '#000000',
        fontWeight: 'medium'
    },
    textDesc: {
        fontSize: 8,
        color: '#000000',
        fontWeight: 'light'
    },
    flexRow: {
        flexDirection: 'row',
    },
    author: {
        flexDirection: 'row',
        marginLeft: '18px',
    },
    hr: {
        width: '100%',
        height: '1px',
        backgroundColor: 'grey',
        margin: '8px 0',
    },
    image: {
        width: '200px',
    },
    noteDetail: {
        flexDirection: 'row',
        gap: '8px',
        lineHeight: '1.5',
    },
    noteHeader: {
        fontSize: '12px',
        flexDirection: 'row',
        gap: '20px',
    },
    nanumGothic: {
        fontFamily: 'Nanum Gothic',
        fontSize: 10,
        color: '#000000',
    },
});

// PDF를 동적으로 생성하는 컴포넌트
const MyDynamicDocument = ({
    exportOptions,
    spaceInfo,
    creator,
    userInfo,
    contents,
    noteItems,
}) => {
    //헤더
    const title = `${spaceInfo.title} Report`;
    const attendees = Object.keys(userInfo).map(uid => userInfo[uid]);

    Font.register({
        family: 'Nanum Gothic',
        src: 'https://fonts.gstatic.com/ea/nanumgothic/v5/NanumGothic-ExtraBold.ttf',
    });

    return (
        <Document title={title} author={creator}>
            <Page size="A4" style={styles.page}>
                <View style={styles.title}>
                    <Text>{title}</Text>
                </View>
                <View style={styles.summary}>
                    {exportOptions.createTime ? (
                        <View style={styles.flexRow}>
                            <Text>Space Created: </Text>
                            <Text >
                                {convertTimestampToLocalString(new Date())}
                            </Text>
                        </View>
                    ) : null}
                    <View style={styles.flexRow}>
                        <Text>Report Generated: </Text>
                        <Text >
                            {convertTimestampToLocalString(spaceInfo.time_created)}
                        </Text>
                        <View style={styles.author}>
                            <Text>by {creator.email}</Text>
                            <Text >
                                ({creator.first_name + ' ' + creator.last_name})
                            </Text>
                        </View>
                    </View>
                    {exportOptions.attendees ? (
                        <View style={styles.flexRow}>
                            <Text>Attendees: </Text>
                            <View style={styles.attendeeList}>
                                {attendees.map(attendee => (
                                    <View style={styles.flexRow} key={attendee.info.email}>
                                        <Text>{attendee.info.email}</Text>
                                        <Text >
                                            (
                                            {attendee.info.first_name +
                                                ' ' +
                                                attendee.info.last_name}
                                            )
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    ) : null}
                </View>
                {exportOptions.contents ? (
                    <View style={styles.contents}>
                        <Text style={styles.subTitle}>Contents</Text>
                        <View style={styles.contentBox}>
                            {contents.map(content => (
                                <View key={content.info.id} style={styles.flexRow}>
                                    <ReactPdfIcon contentType={content.info.type} />
                                    <Text >{content.info.title}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                ) : null}
                <View style={styles.hr}></View>
                <Text style={styles.subTitle}>Notes</Text>
                {noteItems.map((item, index) => (
                    <View style={styles.note} key={item.id}>
                        <Text style={styles.noteTitle}>{`#${index + 1} out of ${noteItems.length}`}</Text>
                        <View style={styles.noteDetail}>
                            <Image style={styles.image} src={item.url} className="image" />

                            <View >
                                <Text style={styles.textMinor}>
                                    {convertTimestampToLocalString(spaceInfo.time_created)} {`by ${item.create_by.first_name} ${item.create_by.last_name}`}</Text>
                                <Text style={styles.textMajor}>{item.title}</Text>
                                <Text style={styles.textDesc}>{item.description}</Text>
                            </View>
                        </View>
                    </View>
                ))}
            </Page>
        </Document>
    );
};

// PDF를 새 창에 열기 위한 컴포넌트
const ReportExport = props => {
    const {
        onReportExport,
        spaceInfo,
        contents,
        userInfo,
        creator,
        exportingNotes,
        exportOptions,
    } = props;

    const fileName = spaceInfo.title + '-report.pdf';

    return (
        <ErrorBoundary>
            <PDFDownloadLink
                className={ReportButton}
                document={
                    <MyDynamicDocument
                        exportOptions={exportOptions}
                        spaceInfo={spaceInfo}
                        creator={creator}
                        userInfo={userInfo}
                        contents={contents}
                        noteItems={exportingNotes}
                    />
                }
                fileName={fileName}
                onClick={onReportExport}
            >
                {({ blob, url, loading, error }) => (loading ? 'Loading...' : 'Report')}
            </PDFDownloadLink>
        </ErrorBoundary>
    );
};

export default ReportExport;
