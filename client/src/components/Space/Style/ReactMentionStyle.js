const ReactMentionStyle = {
    width:'100%',

    // input: {
    //     overflow: 'auto',
    //     height: 70,
    //   },
    //   highlighter: {
    //     boxSizing: 'border-box',
    //     overflow: 'hidden',
    //     height: 70,
    //   },

    control: {
      backgroundColor: '#fff',
      fontSize: 14,
      fontWeight: 'normal',
      minHeight:'30px'
    },
  
    '&multiLine': {
      control: {
        fontFamily: 'monospace',
        borderRadius: '8px'
        // minHeight: 63,
      },
      highlighter: {
        // padding: 9,
        border: '1px solid transparent',
        maxHeight: '90px',
        overflowY: 'auto'
      },
      input: {
        // padding: 9,
        border: 'unset',
        outline:'none',
        maxHeight: '90px',
        overflowY: 'auto'
        // border: '1px solid silver',
      },
    },
  
    '&singleLine': {
      display: 'inline-block',
      width: 180,
  
      highlighter: {
        padding: 1,
        border: '2px inset transparent',
      },
      input: {
        padding: 1,
        border: '2px inset',
      },
    },
  
    suggestions: {
      list: {
        backgroundColor: 'white',
        border: '1px solid rgba(0,0,0,0.15)',
        fontSize: 14,
      },
      item: {
        padding: '5px 15px',
        borderBottom: '1px solid rgba(0,0,0,0.15)',
        '&focused': {
          backgroundColor: '#cee4e5',
        },
      },
    },
  }

  export default ReactMentionStyle;

//   let style = merge({}, defaultStyle, {
//     input: {
//       overflow: 'auto',
//       height: 70,
//     },
//     highlighter: {
//       boxSizing: 'border-box',
//       overflow: 'hidden',
//       height: 70,
//     },
//   })