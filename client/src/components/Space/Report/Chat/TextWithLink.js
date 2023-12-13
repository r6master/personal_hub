import React from 'react';

const TextWithLink = ({ text }) => {
  const renderTextWithLink = () => {
    return text.blocks.map((block, index) => {
      const entities = text.entityMap[index];

      if (entities && entities.length > 0) {
        // If there are entities, create a hyperlink
        return (
          <span key={index}>
            {block.text}{' '}
            {entities.map((entity, entityIndex) => (
              <a key={entityIndex} href={entity.url} target="_blank" rel="noopener noreferrer">
                {entity.text}
              </a>
            ))}
          </span>
        );
      } else {
        // If no entities, just render the text
        return <span key={index}>{block.text} </span>;
      }
    });
  };

  return <div>{renderTextWithLink()}</div>;
};

export default TextWithLink;