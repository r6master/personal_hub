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

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  renderAttachPreview() {
    const props = {
      className: styles.Attach,
      width: 48,
      onClick: () => this.setState({ isVisible: true })
    };

    if (this.props.type === 'image') {
      return (
        <img
          {...props}
          alt='attachment'
          src={`/${this.props.url}`}
        />
      );
    }

    return (
      <img
        {...props}
        alt='attachment'
        src={`/icon/${this.props.type}.png`}
      />
    );
  }

  render() {
    return (
      <div className={styles.AttachContainer}>
        {this.props.type && this.renderAttachPreview()}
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