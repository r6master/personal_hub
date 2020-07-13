import React, { Component } from 'react';
import AttachModal from '../Modals/AttachModal';
import styles from './Attach.module.css';

class Attach extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isVisible: false,
      src: '',
      type: ''
    };
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  componentDidMount() {
    if (this.props.url && this.props.type) {
      const src = this.props.url.includes('data:') ? this.props.url : `/${this.props.url}`;
      const getFileType = fileType => {
        if (fileType.includes('image')) return 'image';
        if (fileType.includes('pdf')) return 'pdf';
        if (fileType.includes('GUIDE')) return 'model';
        if (fileType.includes('video')) return 'video';
        return 'etc';
      }
      this.setState({ src, type: getFileType(this.props.type) });
    }
  }

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  renderAttachPreview() {
    const props = {
      className: styles.Attach,
      width: 48,
      onClick: () => this.setState({ isVisible: true })
    };

    if (this.state.type === 'image') {
      return (
        <img
          {...props}
          alt='attachment'
          src={this.state.src}
        />
      );
    }

    if (this.props.thumbnail_url) {
      return (
        <img
          {...props}
          alt='attachment'
          src={`/${this.props.thumbnail_url}`}
        />
      );
    }

    return (
      <img
        {...props}
        alt='attachment'
        src={`/icon/${this.state.type}.png`}
      />
    );
  }

  render() {
    return (
      <div className={styles.AttachContainer}>
        {this.renderAttachPreview()}
        <AttachModal
          handleOnCancel={this.handleOnCancel}
          isVisible={this.state.isVisible}
          thumbnail_url={this.props.thumbnail_url}
          type={this.props.type}
          url={this.props.url}
        />
      </div>
    );
  }
}

export default Attach;