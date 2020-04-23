import React, { Component } from 'react';
import AttachModal from '../Modals/AttachModal';
import styles from './StepContainer.module.css';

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
    if (this.props.type === 'image') {
      return (
        <img
          alt='attachment'
          className={styles.Attach}
          src={`/resource/${this.props.type}/${this.props.url}`}
          style={{ width: 100 }}
          onClick={() => this.setState({ isVisible: true })}
        />
      );
    }

    if (this.props.type === 'video') {
      return (
        <video
          autoPlay={false}
          className={styles.Attach}
          width={100}
          onClick={() => this.setState({ isVisible: true })}
        >
          <source src={`/resource/${this.props.type}/${this.props.url}`} />
        </video>
      );
    }
  }

  render() {
    return (
      <>
        {this.renderPreview()}
        <AttachModal
          handleOnCancel={this.handleOnCancel}
          isVisible={this.state.isVisible}
          type={this.props.type}
          url={this.props.url}
        />
      </>
    );
  }
}

export default Attach;