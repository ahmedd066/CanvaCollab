import { ReactNode } from "react";
import './NavItem.css'

interface NavItemProps {
    children: ReactNode;
    clickHandler?: () => void;
    style?: React.CSSProperties;
}

function NavItem({children, clickHandler, style} : NavItemProps) {
    return ( 
        <div className="nav-item" onClick={clickHandler} style={style}>
            {children}
        </div> 
    );
}

export default NavItem;