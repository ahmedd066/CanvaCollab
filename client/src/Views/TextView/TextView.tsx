import './TextView.css'
import Searchbar from '../../components/Searchbar/Searchbar';
import PurpleButton from '../../components/PurpleButton/PurpleButton';
import MenuButton from '../../components/MenuButton/MenuButton';

type TextViewProps = {
    addTextItem: (text: string, fontSize: number, fontWeight: number) => void;
}

function TextView({ addTextItem }: TextViewProps) {
    return ( 
        <div className='text-view-comp'>
            <Searchbar></Searchbar>
            <PurpleButton clickHandler={() => addTextItem('Text box', 18, 400)}>
                Add a text box
            </PurpleButton>
            <div className='grid-gap'>
                <p><strong>Default text styles</strong></p>
                <MenuButton align='left' clickHandler={() => addTextItem('Add a heading', 36, 700)}>
                    <h1>Add a heading</h1>
                </MenuButton>
                <MenuButton align='left' clickHandler={() => addTextItem('Add a subheading', 24, 600)}>
                    <p><strong>Add a subheading</strong></p>
                </MenuButton>
                <MenuButton align='left' clickHandler={() => addTextItem('Add a little bit of body text', 16, 300)}>
                    <p style={{fontWeight: 300}}>Add a little bit of body text</p>
                </MenuButton>
            </div>
        </div> 
    );
}

export default TextView;