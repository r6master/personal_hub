import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Typography } from 'antd';
import styles from './FileData.module.css';

class FileData extends Component {
  renderSelectedFileData() {
    const { data, data: { meta } } = this.props.file_data;

    if (data && meta) {
      return (
        <div className={styles.FileDataCard}>
          <Card
            title='Preview'
            cover={<img alt='placeholder' src='https://via.placeholder.com/300?text=Image_Placeholder' />}
          >
            {meta.map((item, i) => (
              <Typography key={i}>
                {Object.keys(item)}: {Object.values(item)}
              </Typography>
            ))}
          </Card>
        </div>
      );
    }

    return (
      <div className={styles.FileDataCard}>
        <Card
          title='Preview'
          cover={<img alt='placeholder' src='https://via.placeholder.com/300?text=Image_Placeholder' />}
        >
          <Typography>file_name:</Typography>
          <Typography>author:</Typography>
          <Typography>profile:</Typography>
        </Card>
      </div>
    );
  }

  render() {
    return (
      <>
        {this.renderSelectedFileData()}
      </>
    );
  }
}

const mapStateToProps = ({ file_list, file_data }) => {
  return {
    file_list,
    file_data
  };
};

export default connect(mapStateToProps)(FileData);