import java.util.*;
/** How an attentive player answers each route hazard. Returns null when the hazard needs nothing this round. */
final class HazardBot {
    private HazardBot(){}
    @SuppressWarnings("unchecked")
    static String choice(GameSession g,Player p){
        Map<String,Object> v=g.view();Map<String,Object> h=(Map<String,Object>)v.get("hazard");
        if(h==null||!Boolean.TRUE.equals(h.get("active")))return null;
        Set<String> f=g.snapshot().claimed();int round=g.snapshot().battle()==null?0:g.snapshot().battle().round();
        boolean act=!String.valueOf(h.get("action")).isEmpty();String obj=act?"combat:OBJECTIVE":null;
        return switch(String.valueOf(h.get("title"))){
            case "Wagon convoy" -> RouteHazard.value(f,"integrity",100)<=40?obj:null;
            case "Signal fires" -> RouteHazard.value(f,"worked",0)<2&&round<3?obj:null;
            case "Blighted ground" -> RouteHazard.value(f,"clean",0)==0&&round%4==3?obj:null;
            case "Failing lamps" -> RouteHazard.value(f,"lamp",6)<=1?obj:null;
            case "Collapsing shaft" -> round%4==3?"combat:DEFEND":null;
            case "War drums" -> RouteHazard.value(f,"drums",0)>=4?obj:null;
            case "Rising water" -> RouteHazard.value(f,"water",0)>=3?obj:null;
            case "Ritual braziers" -> RouteHazard.value(f,"worked",0)==0?obj:null;
            case "Thin air" -> p.getResource()<12?obj:null;
            case "The company fights with you" -> RouteHazard.value(f,"wounds",0)>=2?obj:null;
            default -> null;
        };
    }
}
