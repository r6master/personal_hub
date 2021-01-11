import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Input, InputNumber, Typography } from 'antd';
import { addAction, changeActionInput, deleteAction } from '../../actions';
import styles from './StepContainer.module.css';

class ActionItem extends Component {
  constructor(props) {
    super(props);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleInputNumberChange = this.handleInputNumberChange.bind(this);
    this.handleActionAdd = this.handleActionAdd.bind(this);
    this.handleActionDelete = this.handleActionDelete.bind(this);
  }

  handleInputChange(e) {
    this.props.changeActionInput(
      e.target.value,
      this.props.actionSequence,
      this.props.taskSequence,
      this.props.stepSequence
    );
  }

  handleInputNumberChange(value) {
    this.props.changeActionInput(
      value,
      this.props.actionSequence,
      this.props.taskSequence,
      this.props.stepSequence
    );
  }

  handleActionAdd() {
    this.props.addAction(
      this.props.stepSequence,
      this.props.taskSequence,
      this.props.actionSequence
    );
  }

  handleActionDelete() {
    this.props.deleteAction(
      this.props.stepSequence,
      this.props.taskSequence,
      this.props.actionIndex
    );
  }

  renderActionBtn() {
    if (
      (this.props.isReport && this.props.result) ||
      this.props.taskType === 'CHECK' ||
      this.props.taskType === 'RADIO'
    ) {
      return null;
    }

    return (
      <img
        alt='icon'
        className={styles.ActionIcon}
        src={`/icon/${this.props.taskType.toLowerCase()}.png`}
      />
    );
  }

  renderActionInput() {
    if (this.props.taskType === 'NUMBER') {
      return (
        <InputNumber
          disabled={
            this.props.guide_mode !== 'CREATE' &&
            (this.props.isReport || !this.props.is_modifying)
          }
          placeholder='number'
          min={0}
          onChange={this.handleInputNumberChange}
          defaultValue={0}
          value={this.props.title || this.props.result}
        />
      );
    }

    return (
      <Input
        disabled={
          this.props.guide_mode !== 'CREATE' &&
          (this.props.isReport || !this.props.is_modifying)
        }
        onChange={this.handleInputChange}
        placeholder='title'
        value={this.props.title || this.props.result}
      />
    );
  }

  renderActionResult() {
    // TODO: ADD MORE LOGIC FOR EACH TASK TYPES
    if (this.props.taskType === 'PHOTO') {
      return (
        <img
          alt='action-result'
          className={styles.ActionsResultImg}
          src={`/${this.props.result}`}
        />
      );
    }
    return <Typography>{this.props.result}</Typography>;
  }

  render() {
    return (
      <div className={styles.ActionContainer}>
        {this.renderActionBtn()}
        {this.props.result
          ? this.renderActionResult()
          : this.renderActionInput()}
        {(this.props.guide_mode === 'CREATE' ||
          (this.props.guide_mode === 'VIEW' && this.props.is_modifying)) && (
          <div className={styles.ActionBtns}>
            {this.props.multiple && (
              <Button
                ghost
                className={styles.ActionAddBtn}
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={this.handleActionAdd}
              />
            )}
            <Button
              ghost
              icon='close'
              shape='circle'
              size='small'
              type='danger'
              onClick={this.handleActionDelete}
            />
          </div>
        )}
      </div>
    );
  }
}

function mapStateToProps({ guide_mode, is_modifying }) {
  return {
    guide_mode,
    is_modifying,
  };
}

export default connect(mapStateToProps, {
  addAction,
  changeActionInput,
  deleteAction,
})(ActionItem);
