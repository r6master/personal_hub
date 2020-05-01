import React, { Component } from 'react';
import AttachModal from '../Modals/AttachModal';
import styles from './Attach.module.css';

class Attach extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isVisible: false
    };
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  shouldComponentUpdate(nextProps, nextState) {
    if (this.state.isVisible !== nextState.isVisible) {
      return true;
    }

    if (this.props.url !== nextProps.url) {
      return true;
    }

    return false;
  }

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  renderPreview() {
    if (this.props.type.includes('image')) {
      return (
        <img
          alt='attachment'
          className={styles.Attach}
          src={this.props.url}
          width={48}
          onClick={() => this.setState({ isVisible: true })}
        />
      );
    }

    if (this.props.type.includes('video')) {
      return (
        <video
          autoPlay={false}
          className={styles.Attach}
          width={48}
          onClick={() => this.setState({ isVisible: true })}
        >
          <source src={this.props.url} type='video/mp4' />
        </video>
      );
    }
  }

  render() {
    return (
      <div style={{ margin: '0 0.5em' }}>
        {this.renderPreview()}
        <AttachModal
          handleOnCancel={this.handleOnCancel}
          isVisible={this.state.isVisible}
          type={this.props.type}
          url={this.props.url}
        />
      </div>
    );
  }
}

export default Attach;