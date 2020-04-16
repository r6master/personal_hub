import React, { Component } from 'react';

class Attach extends Component {
  shouldComponentUpdate(nextProps) {
    if (this.props.url !== nextProps.url) {
      return true;
    } else {
      return false;
    }
  }

  renderPreview() {
    if (this.props.type === 'image') {
      return (
        <img
          alt='attachment'
          src={`/resource/${this.props.url}`}
          style={{ width: 200 }}
        />
      );
    }

    if (this.props.type === 'video') {
      return (
        <video controls autoPlay={false} width='200'>
          <source src={`/resource/${this.props.url}`} />
        </video>
      );
    }
  }

  render() {
    return this.renderPreview();
  }
}

export default Attach;