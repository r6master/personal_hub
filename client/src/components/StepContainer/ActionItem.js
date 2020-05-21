import React, { Component } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button } from 'antd';
import { addAction, changeActionInput, deleteAction } from '../../actions';
import styles from './StepContainer.module.css';

class ActionItem extends Component {
  render() {
    return (
      <div className={`${styles.ActionContainer} ${styles.FadeIn}`}>
        <DebounceInput
          className={`ant-input ${(this.props.type === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.ActionInput}`}
          debounceTimeout={300}
          disabled={this.props.type === 'VIEW' && !this.props.isModifying}
          onChange={e => this.props.changeActionInput(e.target.value, this.props.actionSequence, this.props.taskSequence, this.props.stepSequence)}
          value={this.props.title}
        />
        {(this.props.type === 'CREATE' || (this.props.type === 'VIEW' && this.props.isModifying)) && (
          <div className={styles.ActionBtns}>
            {this.props.multiple && (
              <Button
                className={styles.ActionAddBtn}
                ghost
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={() => this.props.addAction(this.props.stepSequence, this.props.taskSequence, this.props.actionSequence)}
              />
            )}
            <Button
              ghost
              icon='close'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => this.props.deleteAction(this.props.stepSequence, this.props.taskSequence, this.props.actionIndex)}
            />
          </div>
        )}
      </div>
    );
  }
}

export default connect(null, { addAction, changeActionInput, deleteAction })(ActionItem);