import React, { Component } from 'react';
import ToolImageModal from '../Modals/ToolImageModal';
import styles from './ToolImage.module.css';

class ToolImage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isVisible: false
    };
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  shouldComponentUpdate(nextProps, nextState) {
    if (this.state.isVisible !== nextState.isVisible) return true;
    if (this.props.url !== nextProps.url) return true;
    if (this.props.tools !== nextProps.tools) return true;
    return false;
  }

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  render() {
    return (
      <>
        <img
          alt='tools'
          className={styles.ToolImg}
          src={`/resource/image/${this.props.resource_url}`}
          onClick={() => this.setState({ isVisible: true })}
        />
        <ToolImageModal
          handleOnCancel={this.handleOnCancel}
          isVisible={this.state.isVisible}
          resource_url={this.props.resource_url}
        />
      </>
    );
  }
}

export default ToolImage;