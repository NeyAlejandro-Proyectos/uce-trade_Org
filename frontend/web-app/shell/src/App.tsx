import TextInput from './components/atoms/TextInput';
import Button from './components/atoms/Button';

export default function App(){
    return (
        <div style={{ maxWidth: 400, margin: '40px auto' }}>
            <TextInput label="Email" type="email" />
            <Button>Sign up</Button>
        </div>
    )
}