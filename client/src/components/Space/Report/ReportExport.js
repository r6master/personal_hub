import React from 'react';
import {
    Page,
    Text,
    View,
    Document,
    Image,
    StyleSheet,
    PDFDownloadLink,
} from '@react-pdf/renderer';
import ErrorBoundary from '../../ErrorBoundary';

// 스타일 정의
const styles = StyleSheet.create({
    page: {
        flexDirection: 'row',
        backgroundColor: '#E4E4E4',
    },
    section: {
        margin: 10,
        padding: 10,
        flexGrow: 1,
    },
    image: {
        width: 100,
        height: 100,
    },
});

// PDF를 동적으로 생성하는 컴포넌트
const MyDynamicDocument = ({ noteItems }) => {
    console.log(noteItems);
    return (    
        <Document>
            <Page size="A4" style={styles.page}>
                {noteItems.map((item, index) => (
                    <View style={styles.section}>
                        <Text>{item.create_by.email}</Text>
                        <Text>
                            {index} {item.title}
                        </Text>
                        <Image src={item.url} style={styles.image} />
                        <Text>
                            {item.description}
                        </Text>
                    </View>
                ))}
            </Page>
        </Document>
  
)};

// PDF를 새 창에 열기 위한 컴포넌트
const ReportExport = props => {
    const { spaceInfo, contents, userInfo, creator, data } = props;

    const title = spaceInfo.title + '-report.pdf';

    return (
        <ErrorBoundary>
            <PDFDownloadLink
                document={<MyDynamicDocument noteItems={data} />}
                fileName={title}
            >
                {({ blob, url, loading, error }) => (loading ? 'Loading...' : 'Report')}
            </PDFDownloadLink>
        </ErrorBoundary>
    );
};

export default ReportExport;
