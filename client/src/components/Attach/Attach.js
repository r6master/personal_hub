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
    if (this.state.isVisible !== nextState.isVisible) return true;
    else if (this.props.url !== nextProps.url) return true;
    else return false;
  }

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  renderPreview() {
    if (this.props.type) {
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
          <img
            alt='video-preview'
            className={styles.Attach}
            src='/icon/video.png'
            width={48}
            onClick={() => this.setState({ isVisible: true })}
          />
        );
      }

      if (this.props.type.includes('pdf')) {
        return (
          <img
            alt='pdf-preview'
            className={styles.Attach}
            src='/icon/pdf.png'
            width={48}
            onClick={() => this.setState({ isVisible: true })}
          />
        );
      }
    }
  }

  render() {
    return (
      <div className={styles.AttachContainer}>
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