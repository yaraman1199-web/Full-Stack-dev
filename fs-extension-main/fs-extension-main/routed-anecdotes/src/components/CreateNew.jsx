import { useState } from "react";
import { useNavigate } from "react-router";
import { useField, useAnecdotes } from "../hooks";

const CreateNew = () => {
  const content = useField("text");
  const [author, setAuthor] = useState("");
  const [info, setInfo] = useState("");

  const { addAnecdote } = useAnecdotes();
  const navigate = useNavigate();

  const { reset, ...inputProps } = content;

  const handleSubmit = async (event) => {
    event.preventDefault();

    const anecdote = {
      content: content.value,
      author,
      info,
      votes: 0,
    };

    await addAnecdote(anecdote);

    content.reset();
    setAuthor("");
    setInfo("");

    navigate("/");
  };

  const handleReset = () => {
    reset();
    setAuthor("");
    setInfo("");
  };

  return (
    <div>
      <h2>create a new anecdote</h2>

      <form onSubmit={handleSubmit}>
        <div>
          content
          <input {...inputProps} />
        </div>

        <div>
          author
          <input
            name="author"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
          />
        </div>

        <div>
          url for more info
          <input
            name="info"
            value={info}
            onChange={(event) => setInfo(event.target.value)}
          />
        </div>

        <button type="submit">create</button>

        <button type="button" onClick={handleReset}>
          reset
        </button>
      </form>
    </div>
  );
};

export default CreateNew;
