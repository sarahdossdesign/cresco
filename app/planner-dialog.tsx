'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function PlannerDialog({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  },[]);
  return <dialog ref={dialog} className="planner-dialog" aria-labelledby="planner-dialog-title" onCancel={event => {event.preventDefault();onClose();}}>
    <header><h2 id="planner-dialog-title">{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={21}/></button></header>
    {children}
  </dialog>;
}

export function moneyInput(form:FormData,name:string) {
  return Number(form.get(name));
}

export function MoneyField({name,label,value=0,min=0,max=1000000}:{name:string;label:string;value?:number;min?:number;max?:number}) {
  return <label className="planner-field"><span>{label}</span><input name={name} type="number" inputMode="decimal" min={min} max={max} step=".01" defaultValue={value || ''} placeholder="0.00" required={min>0}/></label>;
}
