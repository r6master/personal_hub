import React, { Component } from 'react';
import { FiPackage } from 'react-icons/fi';
import { FaRegFilePdf, FaRegFileVideo } from 'react-icons/fa';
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

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  renderAttachPreview() {
    if (this.props.type) {
      if (this.props.type.includes('image')) {
        return (
          <img
            alt='attachment'
            className={styles.Attach}
            src={`/${this.props.url}`}
            width={48}
            onClick={() => this.setState({ isVisible: true })}
          />
        );
      }

      if (this.props.type.includes('video')) {
        return (
          <FaRegFileVideo
            className={styles.Attach}
            size={'2em'}
            onClick={() => this.setState({ isVisible: true })}
          />
        );
      }

      if (this.props.type.includes('model')) {
        return (
          <FiPackage
            className={styles.Attach}
            size={'2em'}
            onClick={() => this.setState({ isVisible: true })}
          />
        );
      }

      if (this.props.type.includes('pdf')) {
        return (
          <FaRegFilePdf
            className={styles.Attach}
            size={'2em'}
            onClick={() => this.setState({ isVisible: true })}
          />
        );
      }
    }
  }

  render() {
    return (
      <div className={styles.AttachContainer}>
        {this.renderAttachPreview()}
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