import React, { Component } from 'react';
import { connect } from 'react-redux';
import ReactLoading from 'react-loading';
import { Typography } from 'antd';
import { fetchFileList } from '../../actions';
import styles from './Home.module.css';

const { Title } = Typography;

class Home extends Component {
  renderLoader() {
    const { is_fetching } = this.props.file_list;

    if (is_fetching) {
      return (
        <div className={styles.LoaderContainer}>
          <ReactLoading
            type='spinningBubbles'
            color='black'
            height={100}
            width={50}
          />
        </div>
      );
    }
    return null;
  }

  render() {
    return (
      <div>
        <Title level={3}>Contents Management</Title>
        {this.renderLoader()}
      </div>
    );
  }
}

const mapStateToProps = ({ current_user, file_list }) => {
  return {
    current_user,
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileList })(Home);