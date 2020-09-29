import React, { Component } from 'react';
import ToolImageModal from '../Modals/ToolImageModal';
import styles from './ToolImage.module.css';

class ToolImage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isVisible: false,
    };
    this.handleOnCancel = this.handleOnCancel.bind(this);
    this.handleModalVisible = this.handleModalVisible.bind(this);
  }

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  handleModalVisible() {
    this.setState({ isVisible: true });
  }

  render() {
    return (
      <React.Fragment>
        <img
          alt='tools'
          className={styles.ToolImg}
          src={`/${this.props.url}`}
          onClick={this.handleModalVisible}
        />
        <ToolImageModal
          handleOnCancel={this.handleOnCancel}
          isVisible={this.state.isVisible}
          url={this.props.url}
        />
      </React.Fragment>
    );
  }
}

export default ToolImage;
