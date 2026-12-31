import { useVoice } from '../../context/VoiceContext.jsx';

export default function ExampleCommands({ commands }) {
  const { submit } = useVoice();
  return (
    <ul className="examples" data-voice-ignore>
      {commands.map((command) => (
        <li key={command}><button type="button" onClick={() => submit(command)}>“{command}”</button></li>
      ))}
    </ul>
  );
}
